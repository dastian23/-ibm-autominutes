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

  const remove = async (meetingUserId: number) => {
    try {
      await meetingUsersApi.remove(meetingUserId)
      setParticipants((prev) => prev.filter((p) => p.id !== meetingUserId))
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not remove participant')
    }
  }

  const updateRole = async (meetingUserId: number, role: string) => {
    try {
      await meetingUsersApi.update(meetingUserId, { role })
      await refresh()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not update role')
    }
  }

  useEffect(() => {
    refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meetingId])

  return { participants, isLoading, refresh, remove, updateRole }
}
