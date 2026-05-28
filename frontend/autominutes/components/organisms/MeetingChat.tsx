'use client'

import { useEffect, useRef, useState } from 'react'
import { format } from 'date-fns'
import {
  ArrowLeftFromLine,
  ArrowRightFromLine,
  ArrowUp,
  Download,
  File,
  MessageCircle,
  Pencil,
  X,
  Reply,
  Paperclip,
  Loader2,
  ArrowLeft,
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
  const { messages, connected, loading, sendMessage, editMessage } = useChat(meetingId)
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState<'right' | 'left'>('right')
  const [text, setText] = useState('')
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null)
  const [editing, setEditing] = useState<ChatMessage | null>(null)
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState<{ url: string; name: string; isImage: boolean } | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!preview) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setPreview(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [preview])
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
    if (editing) {
      const msgId = editing.id
      setEditing(null)
      try {
        await editMessage(msgId, content)
      } catch {
        toast.error('Failed to edit message')
      }
      return
    }
    const replyId = replyTo?.id
    setReplyTo(null)
    await sendMessage({ content, replyToId: replyId })
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      if (editing) { setEditing(null); return }
      if (replyTo) { setReplyTo(null); return }
    }
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const startEditing = (msg: ChatMessage) => {
    setEditing(msg)
    setText(msg.content ?? '')
    setReplyTo(null)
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
      className={`fixed top-14 bottom-0 z-40 flex w-[360px] flex-col bg-card text-card-foreground ${sideClasses} border-border shadow-lg`}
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
              onReply={() => { if (!editing) setReplyTo(msg) }}
              onEdit={msg.senderId === currentUser?.id ? () => startEditing(msg) : undefined}
              onPreview={(url, name, isImage) => setPreview({ url, name, isImage })}
            />
          ))
        )}
      </div>

      {editing ? (
        <div className="flex items-center gap-2 border-t border-border bg-muted/30 px-3 py-1.5 text-xs text-muted-foreground">
          <Pencil className="size-3 shrink-0" />
          <span className="flex-1 truncate">
            Editing message
          </span>
          <button onClick={() => { setEditing(null); setText('') }} className="hover:text-foreground shrink-0">
            <X className="size-3" />
          </button>
        </div>
      ) : replyTo && (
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
          placeholder={editing ? 'Edit message…' : 'Type a message…'}
          className="h-8 text-sm"
        />
        <Button
          size="icon-sm"
          onClick={handleSend}
          disabled={!text.trim()}
          className="size-8 rounded-full"
        >
          <ArrowUp className="size-4" />
        </Button>
      </div>

      {preview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
          onClick={() => setPreview(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-[90vw]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute -top-10 right-0 flex gap-2">
              <button
                onClick={() => setPreview(null)}
                className="flex items-center gap-1 rounded-md bg-white/20 px-3 py-1 text-sm text-white backdrop-blur hover:bg-white/30"
              >
                <ArrowLeft className="size-4" />
                Back
              </button>
            </div>
            {preview.isImage ? (
              <img
                src={preview.url}
                alt={preview.name}
                className="max-h-[85vh] max-w-[85vw] rounded object-contain"
              />
            ) : (
              <div className="flex flex-col items-center gap-4 rounded-lg bg-background p-8">
                <File className="size-16 text-muted-foreground" />
                <p className="text-lg font-medium">{preview.name}</p>
                <a
                  href={preview.url}
                  download={preview.name}
                  className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90"
                >
                  <Download className="size-4" />
                  Download
                </a>
              </div>
            )}
          </div>
        </div>
      )}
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
  onEdit,
  onPreview,
}: {
  msg: ChatMessage
  isOwn: boolean
  onReply: () => void
  onEdit?: () => void
  onPreview: (url: string, name: string, isImage: boolean) => void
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
                  <button
                    onClick={() => onPreview(fileUrl, msg.fileName ?? 'image', true)}
                    className="w-full text-left"
                  >
                    <img
                      src={fileUrl}
                      alt={msg.fileName ?? 'image'}
                      className="max-h-48 w-full cursor-pointer rounded object-contain bg-black/5"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none'
                      }}
                    />
                  </button>
                  <button
                    onClick={() => onPreview(fileUrl, msg.fileName ?? 'image', true)}
                    className="text-[11px] underline underline-offset-2 hover:no-underline inline-flex items-center gap-1 mt-1 opacity-70 hover:opacity-100"
                  >
                    <span>{msg.fileName ?? 'View full size'}</span>
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => onPreview(fileUrl, msg.fileName ?? 'Download file', false)}
                  className="flex w-full items-center gap-1.5 underline underline-offset-2 hover:no-underline"
                >
                  <File className="size-4" />
                  <span className="truncate">{msg.fileName ?? 'Download file'}</span>
                </button>
              )}
            </div>
          )}
          {msg.content && <p className="whitespace-pre-wrap break-words">{msg.content}</p>}
          <p className={`mt-0.5 text-[10px] opacity-70 ${isOwn ? 'text-right' : ''}`}>
            {time}
            {msg.editedAt && <span className="ml-1 italic opacity-60">(edited)</span>}
          </p>
          <div className={`absolute -bottom-4 hidden group-hover:flex gap-1 ${
            isOwn ? 'left-0 -translate-x-1/2' : 'right-0 translate-x-1/2'
          }`}>
            <button
              onClick={onReply}
              className="flex items-center justify-center size-5 rounded-full border bg-background text-muted-foreground hover:text-foreground shadow-sm"
            >
              <Reply className="size-3" />
            </button>
            {onEdit && (
              <button
                onClick={onEdit}
                className="flex items-center justify-center size-5 rounded-full border bg-background text-muted-foreground hover:text-foreground shadow-sm"
              >
                <Pencil className="size-3" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
