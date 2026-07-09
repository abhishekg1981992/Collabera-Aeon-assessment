import { Router } from 'express'
import { transactions } from '../data/transactions.ts'
import { requireAuth } from '../middleware/requireAuth.ts'
import type { SessionStore } from '../store/sessionStore.ts'

export function transactionRoutes(store: SessionStore): Router {
  const router = Router()

  router.get('/transaction-history', requireAuth(store), (_req, res) => {
    res.json({ transactions })
  })

  return router
}
