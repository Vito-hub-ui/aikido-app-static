#!/usr/bin/env bash
# Verifica completa della variante statica: tipi, test, build e garanzie
# "zero backend" sul bundle prodotto. Esci al primo fallimento.
set -euo pipefail
cd "$(dirname "$0")/.."

echo "── 1/4 typecheck ──────────────────────────────"
npm run typecheck

echo "── 2/4 test ───────────────────────────────────"
npm run test

echo "── 3/4 build ──────────────────────────────────"
npm run build

echo "── 4/4 controlli sul bundle statico ───────────"
fail=0
check() {
  if eval "$2"; then echo "  ok   $1"; else echo "  KO   $1"; fail=1; fi
}

check "dist/index.html presente" "[ -f dist/index.html ]"
check "dist/404.html presente (fallback SPA)" "[ -f dist/404.html ]"
check "dist/.nojekyll presente" "[ -f dist/.nojekyll ]"
check "nessuna source map nel bundle" "[ -z \"\$(find dist -name '*.map' -print -quit)\" ]"
check "asset con prefisso /aikido-app-static/" "grep -q '/aikido-app-static/' dist/index.html"
check "nessun riferimento a /api/v1 nel codice sorgente" "! grep -rq '/api/v1' src --include='*.ts' --include='*.tsx'"
check "nessun fetch nel bundle applicativo (api/ eliminata)" "! grep -rqE 'fetch\\(.*/api' src"

if [ "$fail" -ne 0 ]; then
  echo "VERIFICA FALLITA" >&2
  exit 1
fi

echo
echo "Tutto verde. Per l'anteprima della build:"
echo "  npm run preview   →  http://localhost:4174/aikido-app-static/"
