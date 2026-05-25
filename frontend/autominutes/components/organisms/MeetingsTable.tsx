'use client'

import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { ChevronRight } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { Meeting } from '@/lib/types'

export function MeetingsTable({ meetings }: { meetings: Meeting[] }) {
  const router = useRouter()

  return (
    <div className="border-border bg-card overflow-hidden rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Title</TableHead>
            <TableHead className="hidden md:table-cell">Created</TableHead>
            <TableHead className="hidden md:table-cell">Participants</TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {meetings.map((meeting) => (
            <TableRow
              key={meeting.id}
              onClick={() => router.push(`/meetings/${meeting.id}`)}
              className="hover:bg-muted/40 cursor-pointer"
            >
              <TableCell className="font-medium">
                {meeting.title}
                {meeting.description && (
                  <span className="text-muted-foreground mt-0.5 block text-xs font-normal">
                    {meeting.description}
                  </span>
                )}
              </TableCell>
              <TableCell className="text-muted-foreground hidden text-sm md:table-cell">
                {format(new Date(meeting.createdAt), 'MMM d, yyyy')}
              </TableCell>
              <TableCell className="text-muted-foreground hidden text-sm md:table-cell">
                {meeting.participants?.length ?? 0}
              </TableCell>
              <TableCell>
                <ChevronRight className="text-muted-foreground size-4" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
