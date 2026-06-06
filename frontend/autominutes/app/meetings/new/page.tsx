'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { ChevronLeft, FileText, Upload, X } from 'lucide-react'
import { AppShell } from '@/components/templates/AppShell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { meetingsApi, ApiError } from '@/lib/api'
import { useAuthStore } from '@/store/authStore'

const MAX_FILE_SIZE = 10 * 1024 * 1024

const schema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title is too long'),
  transcript: z
    .string()
    .min(1, 'Transcript is required')
    .max(500000, 'Transcript is too long'),
})

type FormData = z.infer<typeof schema>

export default function NewMeetingPage() {
  const router = useRouter()
  const userId = useAuthStore((s) => s.user?.id)
  const [submitting, setSubmitting] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: number } | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const autoResize = () => {
    const el = textareaRef.current
    if (el) {
      el.style.height = 'auto'
      el.style.height = `${el.scrollHeight}px`
    }
  }

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const transcript = watch('transcript')

  useEffect(() => {
    autoResize()
  }, [transcript])

  const readFile = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.txt')) {
      toast.error('Only .txt files are supported')
      return
    }
    if (file.size > MAX_FILE_SIZE) {
      toast.error('File is too large (max 10 MB)')
      return
    }
    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target?.result as string
      setValue('transcript', text, { shouldValidate: true })
      setUploadedFile({ name: file.name, size: file.size })
    }
    reader.onerror = () => toast.error('Failed to read file')
    reader.readAsText(file)
  }

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) readFile(file)
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) readFile(file)
    e.target.value = ''
  }

  const handleRemoveFile = () => {
    setUploadedFile(null)
    setValue('transcript', '', { shouldValidate: true })
  }

  const onSubmit = async (data: FormData) => {
    if (userId === undefined) {
      toast.error('You must be signed in to create a meeting')
      return
    }
    setSubmitting(true)
    try {
      const meeting = await meetingsApi.create(userId, {
        title: data.title,
        transcript: data.transcript,
      })
      router.push(`/meetings/${meeting.id}`)
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Could not create meeting'
      toast.error(message)
      setSubmitting(false)
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl">
        <Link
          href="/meetings"
          className="text-muted-foreground hover:text-foreground mb-6 inline-flex items-center gap-1 text-sm"
        >
          <ChevronLeft className="size-4" />
          Back to meetings
        </Link>

        <div className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight">New meeting</h1>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="title">Title</Label>
            <Input id="title" placeholder="" autoFocus {...register('title')} />
            {errors.title && <p className="text-destructive text-sm">{errors.title.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Transcript</Label>

            <input
              ref={fileInputRef}
              type="file"
              accept=".txt"
              className="hidden"
              onChange={handleFileSelect}
            />

            {uploadedFile ? (
              <div className="border-border bg-muted/30 mb-3 flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm">
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="text-muted-foreground size-5 shrink-0" />
                  <span className="truncate font-medium">{uploadedFile.name}</span>
                  <span className="text-muted-foreground shrink-0">
                    {(uploadedFile.size / 1024).toFixed(1)} KB
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveFile}
                  className="text-muted-foreground/60 hover:text-destructive hover:bg-destructive/10 flex size-7 shrink-0 items-center justify-center rounded-md"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            ) : (
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleFileDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-border hover:border-primary/40 hover:bg-primary/5 text-muted-foreground hover:text-primary group mb-3 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-8 transition-colors ${
                  dragOver ? 'border-primary bg-primary/10' : ''
                }`}
              >
                <div className={`border-border group-hover:border-primary/40 group-hover:bg-primary/10 flex size-9 items-center justify-center rounded-full border transition-colors ${
                  dragOver ? 'border-primary bg-primary/10' : ''
                }`}>
                  <Upload className="size-4" />
                </div>
                <span className="text-sm font-medium">Drop a .txt file here or click to browse</span>
              </div>
            )}

            <p className="text-muted-foreground mb-1 text-center text-xs">
              {uploadedFile ? 'Review your transcript below — you can edit it before creating the meeting.' : 'You can also paste the transcript directly below.'}
            </p>

            <Textarea
              id="transcript"
              placeholder=""
              className="font-mono text-sm min-h-[120px] resize-none overflow-hidden"
              {...(() => {
                const { ref, onChange, ...rest } = register('transcript')
                return {
                  ...rest,
                  ref: (el: HTMLTextAreaElement | null) => {
                    ref(el)
                    textareaRef.current = el
                  },
                  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => {
                    onChange(e)
                    autoResize()
                  },
                }
              })()}
            />
            {errors.transcript && (
              <p className="text-destructive text-sm">{errors.transcript.message}</p>
            )}
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Creating…' : 'Create meeting'}
            </Button>
            <Button type="button" variant="ghost" onClick={() => router.push('/meetings')}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </AppShell>
  )
}
