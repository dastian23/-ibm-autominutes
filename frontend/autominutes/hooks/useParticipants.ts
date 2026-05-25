'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { meetingUsersApi, ApiError } from '@/lib/api'
import type { MeetingUser } from '@/lib/types'

export function useParticipants(meetingId: number | null) {
  const [participants, setParticipants] = useState<MeetingUser[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const refresh = async () => {
    if (meetingId === null) return
    setIsLoading(true)
    try {
      const data = await meetingUsersApi.listForMeeting(meetingId)
      setParticipants(data)
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not load participants')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meetingId])

  return { participants, isLoading, refresh }
}
