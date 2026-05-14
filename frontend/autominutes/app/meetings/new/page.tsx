'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { ChevronLeft } from 'lucide-react'
import { AppShell } from '@/components/templates/AppShell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { meetingsApi, ApiError } from '@/lib/api'
import { useAuthStore } from '@/store/authStore'

const schema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title is too long'),
  description: z.string().min(1, 'Description is required').max(2000, 'Description is too long'),
  transcript: z
    .string()
    .min(1, 'Transcript is required')
    .max(100000, 'Transcript is too long'),
})

type FormData = z.infer<typeof schema>

export default function NewMeetingPage() {
  const router = useRouter()
  const userId = useAuthStore((s) => s.user?.id)
  const [submitting, setSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const onSubmit = async (data: FormData) => {
    if (userId === undefined) {
      toast.error('You must be signed in to create a meeting')
      return
    }
    setSubmitting(true)
    try {
      const meeting = await meetingsApi.create(userId, {
        title: data.title,
        description: data.description,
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
          <p className="text-muted-foreground mt-1.5 text-sm">
            Add a title and paste your transcript. You can edit everything later.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              placeholder="Q3 product review"
              autoFocus
              {...register('title')}
            />
            {errors.title && <p className="text-destructive text-sm">{errors.title.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="A short summary of what the meeting is about."
              rows={3}
              {...register('description')}
            />
            {errors.description && (
              <p className="text-destructive text-sm">{errors.description.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="transcript">Transcript</Label>
            <Textarea
              id="transcript"
              placeholder="Paste the full meeting transcript here."
              rows={10}
              className="font-mono text-sm"
              {...register('transcript')}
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
