#!/usr/bin/env bash
# Avvia la variante STATICAMENTE completa di Aikido App in sviluppo.
# Nessun backend richiesto: nessun FastAPI, nessun database, nessuna API.
set -euo pipefail
cd "$(dirname "$0")/.."

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js >= 20.19 non trovato: installalo prima di proseguire." >&2
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "[avvia] prime dipendenze: npm install …"
  npm install --no-audit --no-fund
fi

echo "[avvia] Aikidō no Michi — variante statica"
echo "[avvia] URL: http://localhost:5174/aikido-app-static/  (Ctrl+C per fermare)"
exec npm run dev
