'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { meetingsApi, ApiError } from '@/lib/api'
import { useAuthStore } from '@/store/authStore'
import type { Meeting } from '@/lib/types'

export function useMeetings() {
  const userId = useAuthStore((s) => s.user?.id)
  const [meetings, setMeetings] = useState<Meeting[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (userId === undefined) return
    setIsLoading(true)
    meetingsApi
      .list(userId)
      .then(setMeetings)
      .catch((err) => {
        toast.error(err instanceof ApiError ? err.message : 'Could not load meetings')
      })
      .finally(() => setIsLoading(false))
  }, [userId])

  return { meetings, isLoading }
}
