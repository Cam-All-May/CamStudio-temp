#!/usr/bin/env python3
"""Renders the Android launcher icons and splash screens from the CAM Studio SVG marks.

Sources: public/favicon.svg (tile) and public/icon-maskable.svg (full bleed).
Needs rsvg-convert (librsvg2-bin) and Pillow. Run from the repo root:
    python3 scripts/render-android-assets.py
The generated PNGs live in android/app/src/main/res and are committed.
"""
import io
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
RES = ROOT / "android/app/src/main/res"
BG = (16, 18, 22, 255)  # #101216, the app theme colour

MARK = """<g fill="#F4F1E8"><rect x="9" y="23" width="7" height="18" rx="3.5"/><rect x="19.5" y="14" width="7" height="36" rx="3.5"/></g>
<g fill="#8D929B"><rect x="37.5" y="19" width="7" height="26" rx="3.5"/><rect x="48" y="26" width="7" height="12" rx="3.5"/></g>
<path d="M26.5 7h11L32 15z" fill="#D4AF37"/><rect x="30" y="13" width="4" height="44" rx="2" fill="#D4AF37"/>"""


def rsvg(svg_text: str, size: int) -> Image.Image:
    png = subprocess.run(
        ["rsvg-convert", "-w", str(size), "-h", str(size)],
        input=svg_text.encode(),
        capture_output=True,
        check=True,
    ).stdout
    return Image.open(io.BytesIO(png)).convert("RGBA")


def file_svg(name: str) -> str:
    return (ROOT / "public" / name).read_text()


def foreground_svg(scale: float) -> str:
    # Mark only, transparent, centred in the 108dp adaptive canvas and kept inside the 66dp safe circle.
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108">'
        f'<g transform="translate(54 54) scale({scale}) translate(-32 -32)">{MARK}</g></svg>'
    )


def circle(img: Image.Image) -> Image.Image:
    mask = Image.new("L", img.size, 0)
    ImageDraw.Draw(mask).ellipse((0, 0, img.size[0] - 1, img.size[1] - 1), fill=255)
    out = Image.new("RGBA", img.size, (0, 0, 0, 0))
    out.paste(img, (0, 0), mask)
    return out


LEGACY = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}
ADAPTIVE = {"mdpi": 108, "hdpi": 162, "xhdpi": 216, "xxhdpi": 324, "xxxhdpi": 432}
for density, px in LEGACY.items():
    d = RES / f"mipmap-{density}"
    rsvg(file_svg("favicon.svg"), px).save(d / "ic_launcher.png")
    circle(rsvg(file_svg("icon-maskable.svg"), px)).save(d / "ic_launcher_round.png")
for density, px in ADAPTIVE.items():
    rsvg(foreground_svg(0.9), px).save(RES / f"mipmap-{density}" / "ic_launcher_foreground.png")

(RES / "values/ic_launcher_background.xml").write_text(
    "<?xml version=\"1.0\" encoding=\"utf-8\"?>\n<resources>\n    <color name=\"ic_launcher_background\">#101216</color>\n</resources>\n"
)


def splash(w: int, h: int, path: Path) -> None:
    img = Image.new("RGBA", (w, h), BG)
    mark = rsvg(file_svg("favicon.svg"), int(min(w, h) * 0.34))
    img.paste(mark, ((w - mark.size[0]) // 2, (h - mark.size[1]) // 2), mark)
    img.convert("RGB").save(path)


splash(480, 320, RES / "drawable/splash.png")
for density, short in {"mdpi": 320, "hdpi": 480, "xhdpi": 720, "xxhdpi": 960, "xxxhdpi": 1280}.items():
    long_side = {"mdpi": 480, "hdpi": 800, "xhdpi": 1280, "xxhdpi": 1600, "xxxhdpi": 1920}[density]
    splash(short, long_side, RES / f"drawable-port-{density}/splash.png")
    splash(long_side, short, RES / f"drawable-land-{density}/splash.png")
print("Android icons and splash screens rendered.")
