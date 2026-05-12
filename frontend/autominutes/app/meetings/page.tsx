'use client'

import { Plus, NotebookPen } from 'lucide-react'
import { AppShell } from '@/components/templates/AppShell'
import { Button } from '@/components/ui/button'

export default function MeetingsPage() {
  const handleCreate = () => {
    
  }

  return (
    <AppShell>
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
          <Button size="lg" onClick={handleCreate} className="gap-2">
            <Plus className="size-4" />
            Create a meeting
          </Button>
        </div>
      </div>
    </AppShell>
  )
}
