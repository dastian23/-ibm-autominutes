'use client'

import { use, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { ChevronLeft, Loader2, Pencil, Sparkles, Trash2, UserPlus, Users } from 'lucide-react'
import { toast } from 'sonner'
import { AppShell } from '@/components/templates/AppShell'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { InviteParticipantsDialog } from '@/components/organisms/InviteParticipantsDialog'
import { useMeeting } from '@/hooks/useMeeting'
import { useParticipants } from '@/hooks/useParticipants'
import { useActionResults } from '@/hooks/useActionResults'
import { useAuthStore } from '@/store/authStore'
import { meetingsApi, ApiError } from '@/lib/api'
import type { ActionResult, MeetingUser } from '@/lib/types'

export default function MeetingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const meetingId = Number(id)
  const router = useRouter()
  const currentUserId = useAuthStore((s) => s.user?.id)
  const { meeting, isLoading } = useMeeting(meetingId)
  const { participants, isLoading: participantsLoading, refresh: refreshParticipants } =
    useParticipants(meetingId)
  const { results, isLoading: resultsLoading, isProcessing, reprocess } =
    useActionResults(meetingId)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  if (isLoading) {
    return (
      <AppShell>
        <DetailSkeleton />
      </AppShell>
    )
  }

  if (!meeting) {
    return (
      <AppShell>
        <NotFound />
      </AppShell>
    )
  }

  const isCreator = currentUserId === meeting.creator?.id
  const excludeUserIds = [meeting.creator.id, ...participants.map((p) => p.user.id)]

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await meetingsApi.delete(meetingId)
      router.push('/meetings')
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not delete meeting')
      setDeleting(false)
      setConfirmOpen(false)
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl">
        <Link
          href="/meetings"
          className="text-muted-foreground hover:text-foreground mb-6 inline-flex items-center gap-1 text-sm"
        >
          <ChevronLeft className="size-4" />
          Back to meetings
        </Link>

        <article className="space-y-8">
          <header className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h1 className="text-3xl font-semibold tracking-tight">{meeting.title}</h1>
              <p className="text-muted-foreground mt-2 text-sm">
                Created {format(new Date(meeting.createdAt), 'MMM d, yyyy')}
                {meeting.creator?.name && <> · by {meeting.creator.name}</>}
              </p>
              {meeting.description && (
                <p className="text-foreground mt-4 whitespace-pre-wrap text-base leading-relaxed">
                  {meeting.description}
                </p>
              )}
            </div>
            {isCreator && (
              <div className="flex shrink-0 items-center gap-2">
                <Link
                  href={`/meetings/${meeting.id}/edit`}
                  className={buttonVariants({ variant: 'outline', size: 'sm' })}
                >
                  <Pencil className="size-4" />
                  Edit
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmOpen(true)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                  Delete
                </Button>
              </div>
            )}
          </header>

          <section className="grid gap-4 md:grid-cols-2">
            <Card className="shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Users className="text-muted-foreground size-4" />
                  People
                </CardTitle>
                {isCreator && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setInviteOpen(true)}
                    className="h-8"
                  >
                    <UserPlus className="size-4" />
                    Invite
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                <PeopleList
                  creatorName={meeting.creator?.name ?? meeting.creator?.email ?? 'Unknown'}
                  creatorEmail={meeting.creator?.email ?? ''}
                  participants={participants}
                  loading={participantsLoading}
                />
              </CardContent>
            </Card>

            <AiResults
              results={results}
              isLoading={resultsLoading}
              isProcessing={isProcessing}
              canReprocess={isCreator}
              onReprocess={reprocess}
            />
          </section>
        </article>
      </div>

      <InviteParticipantsDialog
        meetingId={meeting.id}
        excludeUserIds={excludeUserIds}
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        onInvited={refreshParticipants}
      />

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this meeting?</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {deleting ? 'Deleting…' : 'Delete meeting'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  )
}

function AiResults({
  results,
  isLoading,
  isProcessing,
  canReprocess,
  onReprocess,
}: {
  results: ActionResult[]
  isLoading: boolean
  isProcessing: boolean
  canReprocess: boolean
  onReprocess: () => void
}) {
  const showLoader = isLoading || (isProcessing && results.length === 0)

  if (showLoader) {
    return (
      <Card className="shadow-sm">
        <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
          <Loader2 className="text-primary size-6 animate-spin" />
          <p className="text-base font-medium">The AI is summarizing your meeting…</p>
          <p className="text-muted-foreground text-sm">This may take a moment.</p>
        </CardContent>
      </Card>
    )
  }

  if (results.length === 0) {
    return (
      <Card className="shadow-sm">
        <CardContent className="flex flex-col items-center justify-center gap-4 py-12 text-center">
          <div className="bg-primary/10 flex size-12 items-center justify-center rounded-2xl">
            <Sparkles className="text-primary size-6" />
          </div>
          <div>
            <p className="text-base font-medium">AI summary not generated yet</p>
            <p className="text-muted-foreground mt-1 text-sm">
              Generate a summary and action items from the transcript.
            </p>
          </div>
          {canReprocess && (
            <Button onClick={onReprocess} className="mt-2 gap-2">
              <Sparkles className="size-4" />
              Process with AI
            </Button>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      {results.map((result) => (
        <Card key={result.id} className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">{result.actionType?.name ?? 'Untitled'}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-foreground/90 whitespace-pre-wrap text-sm leading-relaxed">
              {result.result}
            </p>
          </CardContent>
        </Card>
      ))}
    </>
  )
}

function PeopleList({
  creatorName,
  creatorEmail,
  participants,
  loading,
}: {
  creatorName: string
  creatorEmail: string
  participants: MeetingUser[]
  loading: boolean
}) {
  return (
    <ul className="divide-border -mx-2 divide-y">
      <li className="flex items-center justify-between px-2 py-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{creatorName}</p>
          {creatorEmail && <p className="text-muted-foreground truncate text-xs">{creatorEmail}</p>}
        </div>
        <span className="text-muted-foreground text-xs">Creator</span>
      </li>
      {loading && (
        <li className="px-2 py-2">
          <Skeleton className="h-5 w-40" />
        </li>
      )}
      {participants.map((p) => (
        <li key={p.id} className="flex items-center justify-between px-2 py-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">
              {p.user?.name || p.user?.email || 'Unknown user'}
            </p>
            {p.user?.name && p.user?.email && (
              <p className="text-muted-foreground truncate text-xs">{p.user.email}</p>
            )}
          </div>
          <span className="text-muted-foreground text-xs">{p.role || 'Participant'}</span>
        </li>
      ))}
    </ul>
  )
}

function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Skeleton className="h-4 w-32" />
      <div className="space-y-3">
        <Skeleton className="h-9 w-2/3" />
        <Skeleton className="h-4 w-40" />
      </div>
      <Skeleton className="h-40 w-full rounded-xl" />
      <Skeleton className="h-32 w-full rounded-xl" />
    </div>
  )
}

function NotFound() {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center text-center">
      <h2 className="text-xl font-semibold tracking-tight">Meeting not found</h2>
      <p className="text-muted-foreground mt-2 text-sm">
        It may have been deleted or you don&apos;t have access to it.
      </p>
    </div>
  )
}
