#!/usr/bin/env bash
# Extracts embedded images from the developer source PDFs into a working folder.
# Usage: scripts/extract-images.sh <folder-with-pdfs> <output-folder>
# Expected PDFs (names may vary; matched by keyword):
#   *TLS Deck*Cerulean*.pdf      -> deck/
#   *TLS*Flyer*Cerulean*.pdf     -> cfly/
#   *Bi-fold*AZN*.pdf            -> abifold/
#   *Single*Flyer*AZN*.pdf       -> asingle/
#   *Sales*Deck*AZN*.pdf         -> adeck/
set -euo pipefail
IN="$1"; OUT="$2"; mkdir -p "$OUT"
x() { local pat="$1" dir="$2" pre="$3"; local f; f=$(ls "$IN"/$pat 2>/dev/null | head -1 || true)
  [ -z "$f" ] && { echo "missing: $pat"; return; }
  mkdir -p "$OUT/$dir"; pdfimages -p -j "$f" "$OUT/$dir/$pre"; echo "ok: $dir"; }
x "*TLS*Deck*Cerulean*.pdf" deck d
x "*TLS*Flyer*Cerulean*.pdf" cfly c
x "*Bi-fold*AZN*.pdf" abifold b
x "*Single*Flyer*AZN*.pdf" asingle s
x "*Sales*Deck*AZN*.pdf" adeck a
# sharp cannot read PNM; convert soft masks and raw images to PNG.
find "$OUT" \( -name '*.ppm' -o -name '*.pgm' -o -name '*.pbm' \) -exec sh -c 'convert "$1" "${1%.*}.png" && rm "$1"' _ {} \;
