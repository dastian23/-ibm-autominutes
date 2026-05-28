'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import { chatApi } from '@/lib/api'
import { useAuthStore } from '@/store/authStore'
import type { ChatMessage, SendMessageInput } from '@/lib/types'

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8080').replace(/\/+$/, '')

export function useChat(meetingId: number) {
  const user = useAuthStore((s) => s.user)
  const token = useAuthStore((s) => s.token)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [connected, setConnected] = useState(false)
  const [loading, setLoading] = useState(true)
  const clientRef = useRef<Client | null>(null)
  const messagesRef = useRef<ChatMessage[]>([])

  useEffect(() => {
    messagesRef.current = messages
  }, [messages])

  useEffect(() => {
    chatApi.list(meetingId)
      .then(setMessages)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [meetingId])

  useEffect(() => {
    if (!token) return

    const client = new Client({
      webSocketFactory: () => new SockJS(`${API_BASE_URL}/ws`),
      connectHeaders: { Authorization: `Bearer ${token}` },
      onConnect: () => {
        setConnected(true)
        client.subscribe(`/topic/meetings/${meetingId}`, (message) => {
          const msg: ChatMessage = JSON.parse(message.body)
          setMessages((prev) => {
            if (prev.some((m) => m.id === msg.id)) return prev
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
      if (!token) return
      try {
        await chatApi.send(meetingId, input)
      } catch {
        // ignore
      }
    },
    [meetingId, token],
  )

  return { messages, connected, loading, sendMessage }
}
