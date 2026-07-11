import { createApp } from './app.ts'

const PORT = 5174


createApp().listen(PORT, () => {
  console.log(`[api] Dummy Bank mock API listening on http://localhost:${PORT}`)
})
