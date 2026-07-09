/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // Mock banking API runs as a separate Express process (see server/).
      '/api': 'http://localhost:5174',
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/store/**', 'src/lib/**', 'src/hooks/**', 'server/**'],
      exclude: ['server/index.ts'],
    },
  },
})
