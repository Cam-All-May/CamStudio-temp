#!/usr/bin/env bash
# Renders the PNG and ICO icons from the SVG sources in public/.
# Sources: public/favicon.svg (rounded tile) and public/icon-maskable.svg (full-bleed, safe zone).
# Needs rsvg-convert (librsvg2-bin) and ImageMagick. Run by .github/workflows/icons.yml.
set -euo pipefail
cd "$(dirname "$0")/../public"

magick_bin="$(command -v magick || command -v convert)"
render() { rsvg-convert -w "$2" -h "$2" "$1" -o "$3"; }

render favicon.svg 192 pwa-192x192.png
render favicon.svg 512 pwa-512x512.png
render icon-maskable.svg 512 pwa-maskable-512x512.png
render icon-maskable.svg 180 apple-touch-icon.png

tmp="$(mktemp -d)"
for size in 16 32 48; do render favicon.svg "$size" "$tmp/$size.png"; done
"$magick_bin" "$tmp/16.png" "$tmp/32.png" "$tmp/48.png" favicon.ico
rm -rf "$tmp"
echo "Rendered icons:"; ls -l pwa-*.png apple-touch-icon.png favicon.ico
