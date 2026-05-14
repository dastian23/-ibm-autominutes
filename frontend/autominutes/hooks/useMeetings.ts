'use client'

import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { meetingsApi, ApiError } from '@/lib/api'
import { useAuthStore } from '@/store/authStore'
import type { Meeting } from '@/lib/types'

interface UseMeetingsResult {
  meetings: Meeting[]
  isLoading: boolean
  error: ApiError | null
  refresh: () => Promise<void>
}

export function useMeetings(): UseMeetingsResult {
  const userId = useAuthStore((s) => s.user?.id)
  const [meetings, setMeetings] = useState<Meeting[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)

  const fetchMeetings = useCallback(async () => {
    if (userId === undefined) return
    setIsLoading(true)
    setError(null)
    try {
      const data = await meetingsApi.list(userId)
      setMeetings(data)
    } catch (err) {
      const apiError =
        err instanceof ApiError ? err : new ApiError('Unexpected error while loading meetings', 0)
      setError(apiError)
      toast.error(apiError.message)
    } finally {
      setIsLoading(false)
    }
  }, [userId])

  useEffect(() => {
    fetchMeetings()
  }, [fetchMeetings])

  return { meetings, isLoading, error, refresh: fetchMeetings }
}
