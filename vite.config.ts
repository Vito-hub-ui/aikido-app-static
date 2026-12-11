import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// Variante statica: nessun proxy, nessuna API. Base e router basename sono
// allineati su /aikido-app-static/ (sottocartella GitHub Pages del repo
// aikido-app-static). La build va rifatta con questo base: un base /aikido-app/
// farebbe caricare gli asset (e il basename del router) dal progetto sbagliato,
// con schermata vuota su /aikido-app-static/.
export default defineConfig({
  base: '/aikido-app-static/',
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
