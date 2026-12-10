import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// Variante statica: nessun proxy, nessuna API. Base e router basename sono
// allineati su /aikido-app/ (GitHub Pages in sottodominio/branch path).
export default defineConfig({
  base: '/aikido-app/',
  plugins: [react()],
  server: {
    port: 5174,
    strictPort: true,
    host: '127.0.0.1',
  },
  preview: {
    port: 4174,
    strictPort: true,
    host: '127.0.0.1',
  },
  build: {
    sourcemap: false,
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    css: false,
  },
})
