'use client'

import Link from 'next/link'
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

interface MeetingsTableProps {
  meetings: Meeting[]
}

export function MeetingsTable({ meetings }: MeetingsTableProps) {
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
            <TableRow key={meeting.id} className="group hover:bg-muted/40 cursor-pointer">
              <TableCell className="font-medium">
                <Link href={`/meetings/${meeting.id}`} className="block">
                  {meeting.title}
                  {meeting.description && (
                    <span className="text-muted-foreground mt-0.5 block text-xs font-normal">
                      {meeting.description}
                    </span>
                  )}
                </Link>
              </TableCell>
              <TableCell className="text-muted-foreground hidden text-sm md:table-cell">
                {format(new Date(meeting.createdAt), 'MMM d, yyyy')}
              </TableCell>
              <TableCell className="text-muted-foreground hidden text-sm md:table-cell">
                {meeting.participants?.length ?? 0}
              </TableCell>
              <TableCell>
                <ChevronRight className="text-muted-foreground group-hover:text-foreground size-4 transition-colors" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
