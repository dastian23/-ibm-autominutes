'use client'

import { use, useEffect, useState } from 'react'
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
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { useMeeting } from '@/hooks/useMeeting'
import { meetingsApi, ApiError } from '@/lib/api'

const schema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title is too long'),
  description: z.string().min(1, 'Description is required').max(2000, 'Description is too long'),
  transcript: z.string().min(1, 'Transcript is required').max(100000, 'Transcript is too long'),
})

type FormData = z.infer<typeof schema>

export default function EditMeetingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const meetingId = Number(id)
  const router = useRouter()
  const { meeting, isLoading } = useMeeting(Number.isFinite(meetingId) ? meetingId : null)
  const [submitting, setSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  useEffect(() => {
    if (meeting) {
      reset({
        title: meeting.title,
        description: meeting.description ?? '',
        transcript: meeting.transcript ?? '',
      })
    }
  }, [meeting, reset])

  const onSubmit = async (data: FormData) => {
    setSubmitting(true)
    try {
      await meetingsApi.update(meetingId, data)
      router.push(`/meetings/${meetingId}`)
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Could not update meeting'
      toast.error(message)
      setSubmitting(false)
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl">
        <Link
          href={`/meetings/${meetingId}`}
          className="text-muted-foreground hover:text-foreground mb-6 inline-flex items-center gap-1 text-sm"
        >
          <ChevronLeft className="size-4" />
          Back to meeting
        </Link>

        <div className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight">Edit meeting</h1>
          <p className="text-muted-foreground mt-1.5 text-sm">
            Update the title, description, or transcript.
          </p>
        </div>

        {isLoading ? (
          <EditSkeleton />
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="title">Title</Label>
              <Input id="title" autoFocus {...register('title')} />
              {errors.title && <p className="text-destructive text-sm">{errors.title.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" rows={3} {...register('description')} />
              {errors.description && (
                <p className="text-destructive text-sm">{errors.description.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="transcript">Transcript</Label>
              <Textarea
                id="transcript"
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
                {submitting ? 'Saving…' : 'Save changes'}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => router.push(`/meetings/${meetingId}`)}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}
      </div>
    </AppShell>
  )
}

function EditSkeleton() {
  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-9 w-full" />
      </div>
      <div className="space-y-1.5">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-20 w-full" />
      </div>
      <div className="space-y-1.5">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-48 w-full" />
      </div>
    </div>
  )
}
