import express from 'express'
import { authRoutes } from './routes/auth.ts'
import { transactionRoutes } from './routes/transactions.ts'
import { SessionStore } from './store/sessionStore.ts'

interface AppOptions {
  /** Injectable clock so tests can control secure-word expiry and rate limits. */
  now?: () => number
}

// App factory kept separate from the listener so Supertest can exercise the
// full middleware stack without binding a port.
export function createApp(options: AppOptions = {}) {
  const app = express()
  const store = new SessionStore(options.now)

  app.use(express.json())

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' })
  })

  app.use('/api', authRoutes(store))
  app.use('/api', transactionRoutes(store))

  return app
}
