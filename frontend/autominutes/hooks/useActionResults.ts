'use client'

import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { actionResultsApi, ApiError } from '@/lib/api'
import type { ActionResult } from '@/lib/types'

const POLL_INTERVAL_MS = 2000
const POLL_MAX_DURATION_MS = 60000

export function useActionResults(meetingId: number | null) {
  const [results, setResults] = useState<ActionResult[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isProcessing, setIsProcessing] = useState(false)
  const handledIdRef = useRef<number | null>(null)

  const fetchResults = async () => {
    if (meetingId === null) return [] as ActionResult[]
    const data = await actionResultsApi.listForMeeting(meetingId)
    setResults(data)
    return data
  }

  const pollUntilFilled = async () => {
    const deadline = Date.now() + POLL_MAX_DURATION_MS
    while (Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS))
      const latest = await fetchResults()
      if (latest.length > 0 && latest.every((r) => r.result?.trim().length)) return
    }
  }

  const reprocess = async () => {
    if (meetingId === null) return
    setIsProcessing(true)
    try {
      await actionResultsApi.summarise(meetingId)
      await pollUntilFilled()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'AI processing failed')
    } finally {
      setIsProcessing(false)
    }
  }

  useEffect(() => {
    if (meetingId === null) return
    if (handledIdRef.current === meetingId) return
    handledIdRef.current = meetingId

    setIsLoading(true)
    fetchResults()
      .then((data) => {
        const allFilled = data.length > 0 && data.every((r) => r.result?.trim().length)
        if (!allFilled) reprocess()
      })
      .catch((err) => {
        toast.error(err instanceof ApiError ? err.message : 'Could not load AI results')
      })
      .finally(() => setIsLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meetingId])

  return { results, isLoading, isProcessing, reprocess }
}
