#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
if command -v gg >/dev/null 2>&1; then
  echo "[AgriLink] Graftcode Gateway already available in PATH: $(command -v gg)"
  exit 0
fi

echo "[AgriLink] Installing Graftcode Gateway via official installer..."
curl -fsSL https://grft.dev/get | sh
