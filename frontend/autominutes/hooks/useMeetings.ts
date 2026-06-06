'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { meetingsApi, ApiError } from '@/lib/api'
import { useAuthStore } from '@/store/authStore'
import type { Meeting } from '@/lib/types'

export type SortField = 'createdAt' | 'title'

export function useMeetings() {
  const userId = useAuthStore((s) => s.user?.id)
  const [meetings, setMeetings] = useState<Meeting[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<SortField>('createdAt')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')

  const [isInitialLoad, setIsInitialLoad] = useState(true)

  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const fetchMeetings = useCallback(() => {
    if (userId === undefined) return
    setIsLoading(true)
    meetingsApi
      .listFiltered({
        userId,
        title: searchQuery || undefined,
        sortBy,
        sortDir,
      })
      .then(setMeetings)
      .catch((err) => {
        toast.error(err instanceof ApiError ? err.message : 'Could not load meetings')
      })
      .finally(() => {
        setIsLoading(false)
        setIsInitialLoad(false)
      })
  }, [userId, searchQuery, sortBy, sortDir])

  useEffect(() => {
    if (userId === undefined) return

    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(fetchMeetings, 300)

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [userId, searchQuery, sortBy, sortDir, fetchMeetings])

  const toggleSortDir = () => {
    setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
  }

  return {
    meetings,
    isLoading,
    isInitialLoad,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    sortDir,
    setSortDir,
    toggleSortDir,
  }
}
