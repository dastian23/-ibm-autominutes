'use client'

import { useEffect, useRef, useState } from 'react'
import { format } from 'date-fns'
import {
  ArrowLeftFromLine,
  ArrowRightFromLine,
  Download,
  File,
  MessageCircle,
  Send,
  X,
  Reply,
  Paperclip,
  Loader2,
} from 'lucide-react'
import { toast } from 'sonner'
import { useChat } from '@/hooks/useChat'
import { useAuthStore } from '@/store/authStore'
import { chatApi } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { ChatMessage } from '@/lib/types'

export function MeetingChat({ meetingId }: { meetingId: number }) {
  const currentUser = useAuthStore((s) => s.user)
  const { messages, connected, loading, sendMessage } = useChat(meetingId)
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState<'right' | 'left'>('right')
  const [text, setText] = useState('')
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null)
  const [uploading, setUploading] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const prevCountRef = useRef(messages.length)

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight
    }
  }, [messages])

  useEffect(() => {
    const prev = prevCountRef.current
    prevCountRef.current = messages.length

    if (!open && messages.length > prev && prev > 0) {
      const last = messages[messages.length - 1]
      if (last.senderId !== currentUser?.id) {
        const name = last.senderName ?? last.senderEmail
        const snippet = last.content ?? (last.fileName ? `📎 ${last.fileName}` : '[file]')
        toast(`${name}: ${snippet.length > 50 ? snippet.slice(0, 50) + '…' : snippet}`, {
          icon: <MessageCircle className="size-4" />,
          action: { label: 'Open', onClick: () => setOpen(true) },
        })
      }
    }
  }, [messages, open, currentUser])

  const handleSend = async () => {
    if (!text.trim()) return
    const content = text.trim()
    setText('')
    const replyId = replyTo?.id
    setReplyTo(null)
    await sendMessage({ content, replyToId: replyId })
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const result = await chatApi.uploadFile(file)
      const replyId = replyTo?.id
      setReplyTo(null)
      await sendMessage({
        fileUrl: result.fileUrl,
        fileName: result.fileName,
        fileType: result.fileType,
        replyToId: replyId,
      })
    } catch {
      toast.error('Failed to upload file')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  if (!open) {
    return (
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-2">
        <Button
          size="icon"
          className="size-12 rounded-full shadow-lg"
          onClick={() => setOpen(true)}
        >
          <MessageCircle className="size-5" />
        </Button>
      </div>
    )
  }

  const sideClasses = position === 'right'
    ? 'right-4 border-l'
    : 'left-4 border-r'

  return (
    <div
      className={`fixed top-14 bottom-0 z-40 flex w-[360px] flex-col bg-background ${sideClasses} border-border shadow-lg`}
    >
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <div className="flex items-center gap-1">
          {position === 'right' ? (
            <Button variant="ghost" size="icon-sm" onClick={() => setPosition('left')}>
              <ArrowLeftFromLine className="size-4" />
            </Button>
          ) : (
            <Button variant="ghost" size="icon-sm" onClick={() => setPosition('right')}>
              <ArrowRightFromLine className="size-4" />
            </Button>
          )}
          <span className="text-sm font-medium">Chat</span>
          {connected && <span className="bg-green-500 ml-1 size-1.5 rounded-full" title="Connected" />}
        </div>
        <Button variant="ghost" size="icon-sm" onClick={() => setOpen(false)}>
          <X className="size-4" />
        </Button>
      </div>

      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-3 py-3">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="text-muted-foreground size-5 animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <p className="text-muted-foreground py-8 text-center text-sm">No messages yet</p>
        ) : (
          messages.map((msg) => (
            <ChatBubble
              key={msg.id}
              msg={msg}
              isOwn={msg.senderId === currentUser?.id}
              onReply={() => setReplyTo(msg)}
            />
          ))
        )}
      </div>

      {replyTo && (
        <div className="flex items-center gap-2 border-t border-border bg-muted/30 px-3 py-1.5 text-xs text-muted-foreground">
          <Reply className="size-3 shrink-0" />
          <span className="flex-1 truncate">
            Replying to <strong>{replyTo.senderName ?? replyTo.senderEmail}</strong>
            {replyTo.content && `: ${replyTo.content.slice(0, 60)}`}
          </span>
          <button onClick={() => setReplyTo(null)} className="hover:text-foreground shrink-0">
            <X className="size-3" />
          </button>
        </div>
      )}

      <div className="flex items-center gap-2 border-t border-border p-2">
        <label className="cursor-pointer">
          <input
            type="file"
            className="hidden"
            accept="image/*,.pdf,.doc,.docx,.txt,.csv,.xlsx"
            onChange={handleFileUpload}
            disabled={uploading}
          />
          {uploading ? (
            <Loader2 className="text-muted-foreground size-5 animate-spin" />
          ) : (
            <Paperclip className="text-muted-foreground hover:text-foreground size-5" />
          )}
        </label>
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message…"
          className="h-8 text-sm"
        />
          <Button
              size="icon-sm"
              onClick={handleSend}
              disabled={!text.trim()}
              className="flex items-center justify-center"
            >
              <Send className="size-3.5" />
            </Button>
      </div>
    </div>
  )
}

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8080').replace(/\/+$/, '')
const SERVER_BASE = API_BASE.replace(/\/api$/, '')

function resolveFileUrl(url: string | null): string | null {
  if (!url) return null
  if (url.startsWith('http')) return url
  return `${SERVER_BASE}${url}`
}

const IMAGE_EXTENSIONS = /\.(jpe?g|png|gif|webp|bmp|svg|heic|avif)$/i

function isImageFile(msg: ChatMessage): boolean {
  if (msg.fileType?.startsWith('image/')) return true
  if (msg.fileName && IMAGE_EXTENSIONS.test(msg.fileName)) return true
  if (msg.fileUrl && IMAGE_EXTENSIONS.test(msg.fileUrl)) return true
  return false
}

function ChatBubble({
  msg,
  isOwn,
  onReply,
}: {
  msg: ChatMessage
  isOwn: boolean
  onReply: () => void
}) {
  const time = format(new Date(msg.createdAt), 'HH:mm')
  const senderName = msg.senderName ?? msg.senderEmail
  const fileUrl = resolveFileUrl(msg.fileUrl)
  const isImage = isImageFile(msg)

  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[85%] space-y-1 ${isOwn ? 'items-end' : 'items-start'}`}>
        <p className={`text-[11px] text-muted-foreground ${isOwn ? 'text-right' : ''}`}>
          {isOwn ? 'You' : senderName}
        </p>

        {msg.replyToId && msg.replyToSenderName && (
          <div className="border-l-2 border-muted-foreground/30 bg-muted/20 rounded-r-md px-2 py-1 text-xs text-muted-foreground">
            <p className="font-medium">{msg.replyToSenderName}</p>
            <p className="truncate">{msg.replyToContent ?? ''}</p>
          </div>
        )}

        <div
          className={`group relative rounded-lg px-3 py-1.5 text-sm ${
            isOwn
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-foreground'
          }`}
        >
          {fileUrl && (
            <div className="mb-1 space-y-1">
              {isImage ? (
                <div className="relative">
                  <img
                    src={fileUrl}
                    alt={msg.fileName ?? 'image'}
                    className="max-h-48 w-full rounded object-contain bg-black/5"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none'
                    }}
                  />
                  <a
                    href={fileUrl}
                    download={msg.fileName}
                    className="text-[11px] underline underline-offset-2 hover:no-underline inline-flex items-center gap-1 mt-1 opacity-70 hover:opacity-100"
                  >
                    <Download className="size-3" />
                    {msg.fileName ?? 'Download'}
                  </a>
                </div>
              ) : (
                <a
                  href={fileUrl}
                  download={msg.fileName}
                  className="flex items-center gap-1.5 underline underline-offset-2 hover:no-underline"
                >
                  <File className="size-4" />
                  <span className="truncate">{msg.fileName ?? 'Download file'}</span>
                </a>
              )}
            </div>
          )}
          {msg.content && <p className="whitespace-pre-wrap break-words">{msg.content}</p>}
          <p className={`mt-0.5 text-[10px] opacity-70 ${isOwn ? 'text-right' : ''}`}>{time}</p>
          <button
            onClick={onReply}
            className={`absolute -bottom-4 hidden group-hover:flex items-center justify-center size-5 rounded-full border bg-background text-muted-foreground hover:text-foreground shadow-sm ${
              isOwn ? '-left-2' : '-right-2'
            }`}
          >
            <Reply className="size-3" />
          </button>
        </div>
      </div>
    </div>
  )
}
