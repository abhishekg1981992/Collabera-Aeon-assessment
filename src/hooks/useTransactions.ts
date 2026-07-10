import { useCallback, useEffect, useState } from 'react'
import { ApiError, apiGet } from '../lib/api.ts'
import type { Transaction } from '../lib/transactions.ts'
import { useAppSelector } from '../store/hooks.ts'

interface TransactionsState {
  data: Transaction[] | null
  loading: boolean
  error: string | null
  reload: () => void
}

/** Fetches transaction history for the signed-in user, with retry. */
export function useTransactions(): TransactionsState {
  const token = useAppSelector((s) => s.auth.token)
  const [data, setData] = useState<Transaction[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError(null)
    try {
      const res = await apiGet<{ transactions: Transaction[] }>('/api/transaction-history', token)
      setData(res.transactions)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to load transactions.')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    void load()
  }, [load])

  return { data, loading, error, reload: () => void load() }
}
