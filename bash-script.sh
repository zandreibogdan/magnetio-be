#!/usr/bin/env bash
set -euo pipefail

# --- Config (edit these) ---
URL="http://localhost:3000/print/prepare"
FILE_PATH="./foto.png"
TARGET_DPI=300
TARGET_WIDTH_MM=100
TARGET_HEIGHT_MM=70

# --- Basic validation ---
if [[ ! -f "$FILE_PATH" ]]; then
  echo "Error: file not found: $FILE_PATH" >&2
  exit 1
fi

# --- Request ---
curl -sS -X POST "$URL" \
  -F "file=@${FILE_PATH}" \
  -F "targetDpi=${TARGET_DPI}" \
  -F "targetWidthMm=${TARGET_WIDTH_MM}" \
  -F "targetHeightMm=${TARGET_HEIGHT_MM}"