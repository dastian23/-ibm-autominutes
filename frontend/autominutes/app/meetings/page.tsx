'use client'

import { useRouter } from 'next/navigation'
import { Plus, NotebookPen, Search, ArrowUp, ArrowDown } from 'lucide-react'
import { AppShell } from '@/components/templates/AppShell'
import { MeetingsTable } from '@/components/organisms/MeetingsTable'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { useMeetings } from '@/hooks/useMeetings'

export default function MeetingsPage() {
  const router = useRouter()
  const {
    meetings,
    isLoading,
    isInitialLoad,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    sortDir,
    toggleSortDir,
  } = useMeetings()

  const handleCreate = () => router.push('/meetings/new')

  if (isInitialLoad && isLoading && meetings.length === 0) {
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

  const SortIcon = sortDir === 'asc' ? ArrowUp : ArrowDown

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

        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="text-muted-foreground absolute left-3 top-1/2 size-4 -translate-y-1/2" />
            <Input
              placeholder="Search meetings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={sortBy} onValueChange={(v) => setSortBy(v as 'createdAt' | 'title')}>
            <SelectTrigger className="w-32">
              <SelectValue>{sortBy === 'createdAt' ? 'Date' : 'Title'}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="createdAt">Date</SelectItem>
              <SelectItem value="title">Title</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" onClick={toggleSortDir}>
            <SortIcon className="size-4" />
          </Button>
        </div>

        {meetings.length === 0 ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center text-center">
            <div className="bg-muted/60 mb-6 flex size-14 items-center justify-center rounded-2xl">
              <NotebookPen className="text-muted-foreground size-6" />
            </div>
            <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
              No meetings found
            </h1>
            <p className="text-muted-foreground mt-2 text-sm">
              {searchQuery ? 'Try a different search term' : 'Create a new meeting to get started'}
            </p>
            <Button size="lg" onClick={handleCreate} className="mt-8 gap-2">
              <Plus className="size-4" />
              Create a meeting
            </Button>
          </div>
        ) : (
          <MeetingsTable meetings={meetings} />
        )}
      </div>
    </AppShell>
  )
}
