'use client'

import { useEffect, useCallback, useState } from 'react'
import { toast } from 'sonner'
import { meetingsApi, ApiError } from '@/lib/api'
import type { Meeting } from '@/lib/types'

export function useMeeting(id: number | null) {
  const [meeting, setMeeting] = useState<Meeting | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const load = useCallback(() => {
    if (id === null) return
    setIsLoading(true)
    meetingsApi
      .get(id)
      .then(setMeeting)
      .catch((err) => {
        toast.error(err instanceof ApiError ? err.message : 'Could not load meeting')
      })
      .finally(() => setIsLoading(false))
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  const updateFields = async (updates: { title?: string; description?: string; transcript?: string }) => {
    if (!meeting) return
    const payload = {
      title: updates.title ?? meeting.title,
      description: updates.description ?? meeting.description ?? '',
      transcript: updates.transcript ?? meeting.transcript ?? '',
    }
    try {
      const updated = await meetingsApi.update(meeting.id, payload)
      setMeeting(updated)
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not save changes')
      throw err
    }
  }

  return { meeting, isLoading, updateFields, refresh: load }
}
