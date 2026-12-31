#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
VERSION="$(node -p "require('$ROOT_DIR/manifest.json').version")"
OUT_DIR="$ROOT_DIR/dist"
OUT_ZIP="$OUT_DIR/cleanfeed-linkedin-v${VERSION}.zip"

mkdir -p "$OUT_DIR"
rm -f "$OUT_ZIP"

cd "$ROOT_DIR"
zip -r "$OUT_ZIP" manifest.json icons src -x "*.DS_Store"

echo "Built Chrome Web Store package: $OUT_ZIP"
