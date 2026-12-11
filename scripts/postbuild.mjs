#!/usr/bin/env node
// GitHub Pages non conosce gli SPA fallback: si copia la shell come 404.html
// (così ogni deep link /aikido-app-static/app/... risponde comunque) e si aggiunge
// .nojekyll per disattivare il processing Jekyll del branch/pages.
import { copyFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const index = join(dist, 'index.html')

if (!existsSync(index)) {
  console.error('[postbuild] dist/index.html mancante: eseguire prima "vite build".')
  process.exit(1)
}

copyFileSync(index, join(dist, '404.html'))
writeFileSync(join(dist, '.nojekyll'), '')
console.log('[postbuild] generati dist/404.html e dist/.nojekyll')
