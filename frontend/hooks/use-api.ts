'use client'

/**
 * hooks/use-api.ts
 *
 * Generic hook for API calls with loading, error, and refetch support.
 * Usage:
 *   const { data, loading, error, refetch } = useApi(getPatients)
 *   const { data: patient } = useApi(() => getPatient('P001'))
 */

import { useState, useEffect, useCallback } from 'react'
import type { ApiError } from '@/lib/api'

interface UseApiState<T> {
  data: T | null
  loading: boolean
  error: string | null
  refetch: () => void
}

export function useApi<T>(
  fn: () => Promise<T>,
  deps: unknown[] = []
): UseApiState<T> {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [trigger, setTrigger] = useState(0)

  const refetch = useCallback(() => setTrigger((n) => n + 1), [])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    fn()
      .then((result) => {
        if (!cancelled) {
          setData(result)
          setLoading(false)
        }
      })
      .catch((err: ApiError | Error) => {
        if (!cancelled) {
          setError('message' in err ? err.message : 'An unexpected error occurred')
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger, ...deps])

  return { data, loading, error, refetch }
}

/**
 * useMutation — for POST/PUT/DELETE calls
 * Usage:
 *   const { mutate, loading, error } = useMutation(createPatient)
 *   await mutate({ name: 'John', age: 30 })
 */
interface UseMutationState<TArgs, TResult> {
  mutate: (args: TArgs) => Promise<TResult | null>
  loading: boolean
  error: string | null
  reset: () => void
}

export function useMutation<TArgs, TResult>(
  fn: (args: TArgs) => Promise<TResult>
): UseMutationState<TArgs, TResult> {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const reset = useCallback(() => setError(null), [])

  const mutate = useCallback(
    async (args: TArgs): Promise<TResult | null> => {
      setLoading(true)
      setError(null)
      try {
        const result = await fn(args)
        setLoading(false)
        return result
      } catch (err: unknown) {
        const message =
          err && typeof err === 'object' && 'message' in err
            ? (err as ApiError).message
            : 'An unexpected error occurred'
        setError(message)
        setLoading(false)
        return null
      }
    },
    [fn]
  )

  return { mutate, loading, error, reset }
}