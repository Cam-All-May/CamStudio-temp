# Icons

CAM Studio's icon is a waveform with a gold playhead: the studio's two jobs, recording and editing, in one flat mark. It follows the flat, simple house style: one dark tile, four rounded bars, no gradients, no glow.

| Part | Colour | Meaning |
|---|---|---|
| Tile | `#101216` | Same as the app's theme colour |
| Left bars | `#F4F1E8` | Audio already played |
| Right bars | `#8D929B` | Audio still to come |
| Playhead | `#D4AF37` | The INK signature gold |

The bars are thick on purpose so the mark stays readable at 16 px in a browser tab.

## Files

| File | Kind | Used for |
|---|---|---|
| `public/favicon.svg` | Source | Browser tab icon, install manifest |
| `public/icon-maskable.svg` | Source | Full-bleed version with the mark inside the safe zone, for round and squircle launcher shapes |
| `public/pwa-192x192.png`, `public/pwa-512x512.png` | Rendered | Install manifest |
| `public/pwa-maskable-512x512.png` | Rendered | Install manifest (`maskable`) |
| `public/apple-touch-icon.png` | Rendered | iOS home screen |
| `public/favicon.ico` | Rendered | Browsers that ask for `/favicon.ico` (16, 32 and 48 px) |

## How the PNG and ICO files are made

Only the two SVG files are edited by hand. The workflow **Render icons** (`.github/workflows/icons.yml`) runs `scripts/render-icons.sh` whenever an SVG source or that script changes, and commits the rendered files to `main`. That commit triggers a new Cloudflare build, so the new icons are included in the deployed app and in the offline cache.

To change the icon: edit the SVG, push, and wait for the workflow and the following build. Raise the `?v=` number on the icon link in `index.html` so browsers fetch the new tab icon.

**Status:** the render script was run and checked for output sizes and repeatable results. The workflow itself is NOT RUN until its first run on GitHub (Actions → Render icons). Until it has committed the PNG files, the manifest lists icons that are not deployed yet; the SVG icon still works.

## Rest of the CAM family

Camleinad and CamOS have their own marks (a record with a C-shaped groove, and a panel layout), so the three no longer share one template. lanes and NoteLab2 keep their own icons.
