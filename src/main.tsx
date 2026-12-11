import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
// Solo i subset latin/latin-ext realmente necessari all'italiano (inclusa la ō
// di "Aikidō no Michi", che vive in latin-ext) e i pesi usati dal design system.
// Il kanji 合 del logo è renderizzato con font CJK di sistema: nessun asset remoto.
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/cormorant-garamond/latin-700.css'
import '@fontsource/cormorant-garamond/latin-ext-600.css'
import '@fontsource/cormorant-garamond/latin-ext-700.css'
import '@fontsource/manrope/latin-400.css'
import '@fontsource/manrope/latin-500.css'
import '@fontsource/manrope/latin-600.css'
import '@fontsource/manrope/latin-700.css'
import '@fontsource/manrope/latin-ext-400.css'
import '@fontsource/manrope/latin-ext-500.css'
import '@fontsource/manrope/latin-ext-600.css'
import '@fontsource/manrope/latin-ext-700.css'
import './styles/app.css'
import App from './App'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      staleTime: 30 * 1000,
      refetchOnWindowFocus: false,
    },
    mutations: { retry: false },
  },
})

// Base coerente con vite.config.ts: in dev e su GitHub Pages l'app vive sotto
// /aikido-app-static/. Il basename del router è la stessa base senza slash finale.
const BASENAME = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '') || '/'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter basename={BASENAME}>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
