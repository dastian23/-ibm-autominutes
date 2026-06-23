'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import { chatApi } from '@/lib/api'
import { useAuthStore } from '@/store/authStore'
import type { ChatMessage, SendMessageInput } from '@/lib/types'

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8080').replace(/\/+$/, '')
const SERVER_BASE_URL = API_BASE_URL.replace(/\/api$/, '')

export function useChat(meetingId: number) {
  const user = useAuthStore((s) => s.user)
  const token = useAuthStore((s) => s.token)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [connected, setConnected] = useState(false)
  const [loading, setLoading] = useState(true)
  const clientRef = useRef<Client | null>(null)
  const tempId = useRef(0)

  useEffect(() => {
    chatApi.list(meetingId)
      .then(setMessages)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [meetingId])

  useEffect(() => {
    if (!token) return

    const client = new Client({
      webSocketFactory: () => new SockJS(`${SERVER_BASE_URL}/ws`),
      connectHeaders: { Authorization: `Bearer ${token}` },
      onConnect: () => {
        setConnected(true)
        client.subscribe(`/topic/meetings/${meetingId}`, (message) => {
          const msg: ChatMessage = JSON.parse(message.body)
          setMessages((prev) => {
            const idx = prev.findIndex((m) => m.id === msg.id)
            if (idx >= 0) {
              const updated = [...prev]
              updated[idx] = msg
              return updated
            }
            return [...prev, msg]
          })
        })
      },
      onDisconnect: () => setConnected(false),
      onStompError: () => setConnected(false),
    })

    client.activate()
    clientRef.current = client

    return () => {
      client.deactivate()
    }
  }, [meetingId, token])

  const sendMessage = useCallback(
    async (input: SendMessageInput) => {
      if (!token || !user) return

      tempId.current -= 1
      const optimistic: ChatMessage = {
        id: tempId.current,
        meetingId,
        senderId: user.id,
        senderName: user.name,
        senderEmail: user.email,
        content: input.content ?? null,
        fileUrl: input.fileUrl ?? null,
        fileName: input.fileName ?? null,
        fileType: input.fileType ?? null,
        replyToId: input.replyToId ?? null,
        replyToSenderName: null,
        replyToContent: null,
        createdAt: new Date().toISOString(),
        editedAt: null,
      }
      setMessages((prev) => [...prev, optimistic])

      try {
        const saved = await chatApi.send(meetingId, input)
        setMessages((prev) => {
          const withoutOptimistic = prev.filter((m) => m.id !== optimistic.id)
          const existsIdx = withoutOptimistic.findIndex((m) => m.id === saved.id)
          if (existsIdx >= 0) {
            const copy = [...withoutOptimistic]
            copy[existsIdx] = saved
            return copy
          }
          return [...withoutOptimistic, saved]
        })
      } catch {
        setMessages((prev) => prev.filter((m) => m.id !== optimistic.id))
      }
    },
    [meetingId, token, user],
  )

  const editMessage = useCallback(
    async (messageId: number, newContent: string) => {
      if (!token) return
      const saved = await chatApi.update(meetingId, messageId, newContent)
      setMessages((prev) => prev.map((m) => (m.id === messageId ? saved : m)))
    },
    [meetingId, token],
  )

  return { messages, connected, loading, sendMessage, editMessage }
}
