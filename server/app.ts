import express from 'express'

// App factory kept separate from the listener so Supertest can exercise the
// full middleware stack without binding a port.
export function createApp() {
  const app = express()
  app.use(express.json())

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' })
  })

  return app
}
