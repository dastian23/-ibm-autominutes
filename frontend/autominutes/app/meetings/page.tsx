'use client'

import { useRouter } from 'next/navigation'
import { Plus, NotebookPen } from 'lucide-react'
import { AppShell } from '@/components/templates/AppShell'
import { MeetingsTable } from '@/components/organisms/MeetingsTable'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useMeetings } from '@/hooks/useMeetings'

export default function MeetingsPage() {
  const router = useRouter()
  const { meetings, isLoading } = useMeetings()

  const handleCreate = () => {
    router.push('/meetings/new')
  }

  return (
    <AppShell>
      {isLoading ? (
        <LoadingState />
      ) : meetings.length === 0 ? (
        <EmptyState onCreate={handleCreate} />
      ) : (
        <ListState meetings={meetings} onCreate={handleCreate} />
      )}
    </AppShell>
  )
}

function LoadingState() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-9 w-36" />
      </div>
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
    </div>
  )
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center text-center">
      <div className="bg-muted/60 mb-6 flex size-14 items-center justify-center rounded-2xl">
        <NotebookPen className="text-muted-foreground size-6" />
      </div>

      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
        No meetings in your library
      </h1>
      <p className="text-muted-foreground mt-3 max-w-md text-base">
        Create a meeting by uploading a transcript.
      </p>

      <div className="mt-8 flex items-center gap-3">
        <Button size="lg" onClick={onCreate} className="gap-2">
          <Plus className="size-4" />
          Create a meeting
        </Button>
      </div>
    </div>
  )
}

function ListState({
  meetings,
  onCreate,
}: {
  meetings: import('@/lib/types').Meeting[]
  onCreate: () => void
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Meetings</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {meetings.length} {meetings.length === 1 ? 'meeting' : 'meetings'} in your library
          </p>
        </div>
        <Button onClick={onCreate} className="gap-2">
          <Plus className="size-4" />
          New meeting
        </Button>
      </div>

      <MeetingsTable meetings={meetings} />
    </div>
  )
}
