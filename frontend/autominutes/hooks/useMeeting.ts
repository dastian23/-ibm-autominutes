'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { meetingsApi, ApiError } from '@/lib/api'
import type { Meeting } from '@/lib/types'

export function useMeeting(id: number | null) {
  const [meeting, setMeeting] = useState<Meeting | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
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

  return { meeting, isLoading }
}
