'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { actionResultsApi, ApiError } from '@/lib/api'
import type { ActionResult } from '@/lib/types'

export function useActionResults(meetingId: number | null) {
  const [results, setResults] = useState<ActionResult[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isProcessing, setIsProcessing] = useState(false)

  const reprocess = async () => {
    if (meetingId === null) return
    setIsProcessing(true)
    try {
      const data = await actionResultsApi.process(meetingId)
      setResults(data)
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'AI processing failed')
    } finally {
      setIsProcessing(false)
    }
  }

  useEffect(() => {
    if (meetingId === null) return
    setIsLoading(true)
    actionResultsApi
      .listForMeeting(meetingId)
      .then((data) => {
        setResults(data)
        if (data.length === 0) reprocess()
      })
      .catch((err) => {
        toast.error(err instanceof ApiError ? err.message : 'Could not load AI results')
      })
      .finally(() => setIsLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meetingId])

  return { results, isLoading, isProcessing, reprocess }
}
