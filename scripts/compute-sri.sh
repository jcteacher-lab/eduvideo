#!/usr/bin/env bash
# Calcula el hash SRI (sha384) de un recurso remoto para pegarlo en index.html.
# Uso:  ./scripts/compute-sri.sh https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js
set -euo pipefail
URL="${1:?Uso: $0 <url>}"
echo -n "sha384-"
curl -fsSL "$URL" | openssl dgst -sha384 -binary | openssl base64 -A
echo