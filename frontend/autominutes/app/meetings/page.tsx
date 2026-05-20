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

  const handleCreate = () => router.push('/meetings/new')

  if (isLoading) {
    return (
      <AppShell>
        <div className="space-y-4">
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </AppShell>
    )
  }

  if (meetings.length === 0) {
    return (
      <AppShell>
        <div className="flex min-h-[70vh] flex-col items-center justify-center text-center">
          <div className="bg-muted/60 mb-6 flex size-14 items-center justify-center rounded-2xl">
            <NotebookPen className="text-muted-foreground size-6" />
          </div>
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
            No meetings in your library
          </h1>
          <Button size="lg" onClick={handleCreate} className="mt-8 gap-2">
            <Plus className="size-4" />
            Create a meeting
          </Button>
        </div>
      </AppShell>
    )
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Meetings</h1>
            <p className="text-muted-foreground mt-1 text-sm">
              {meetings.length} {meetings.length === 1 ? 'meeting' : 'meetings'} in your library
            </p>
          </div>
          <Button onClick={handleCreate} className="gap-2">
            <Plus className="size-4" />
            New meeting
          </Button>
        </div>
        <MeetingsTable meetings={meetings} />
      </div>
    </AppShell>
  )
}
