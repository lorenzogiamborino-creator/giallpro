"""Generate PNG/ICO app icons from static/logo.svg.

Run: python3 tools/make_icons.py
Requires: cairosvg, pillow
"""
from __future__ import annotations

import io
from pathlib import Path

import cairosvg
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
STATIC = ROOT / "static"
ICONS = STATIC / "icons"
BG = (11, 12, 15, 255)


def render(size: int) -> Image.Image:
    png = cairosvg.svg2png(
        bytestring=(STATIC / "logo.svg").read_bytes(),
        output_width=size,
        output_height=size,
    )
    return Image.open(io.BytesIO(png)).convert("RGBA")


def full_bleed(base: Image.Image, size: int, ratio: float, name: str) -> None:
    canvas = Image.new("RGBA", (size, size), BG)
    inner = int(size * ratio)
    logo = base.resize((inner, inner), Image.LANCZOS)
    canvas.alpha_composite(logo, ((size - inner) // 2, (size - inner) // 2))
    canvas.convert("RGB").save(ICONS / name, optimize=True)


def main() -> None:
    ICONS.mkdir(parents=True, exist_ok=True)
    base = render(1024)

    base.save(ICONS / "icon-1024.png", optimize=True)
    for size in (512, 192):
        base.resize((size, size), Image.LANCZOS).save(
            ICONS / f"icon-{size}.png", optimize=True
        )

    full_bleed(base, 512, 0.78, "maskable-512.png")
    full_bleed(base, 180, 0.94, "apple-touch-icon.png")

    for size in (16, 32, 48):
        base.resize((size, size), Image.LANCZOS).save(
            ICONS / f"favicon-{size}.png", optimize=True
        )

    base.resize((256, 256), Image.LANCZOS).save(
        ICONS / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48), (64, 64)]
    )
    print("icons written to", ICONS)


if __name__ == "__main__":
    main()
