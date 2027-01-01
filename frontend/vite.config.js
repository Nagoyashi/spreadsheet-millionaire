import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { prerender } from './vite-plugins/prerender.ts'
import { serviceWorker } from './vite-plugins/serviceWorker.ts'

export default defineConfig({
  plugins: [react(), tailwindcss(), prerender(), serviceWorker()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.js',
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})
