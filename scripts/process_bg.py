#!/usr/bin/env python3
"""
Cover-fit the 1536×1024 overworld tiles to the game's 1920×1080 screen so each
background maps 1:1 to game coordinates (collision rects can then be authored
directly in 1920×1080 space).

Cover-fit = scale to fill (preserving aspect), then centre-crop the overflow.
For 1536×1024 → 1920×1080 the scale is 1.25, giving 1920×1280, cropped to 1080
(100px off the top and bottom — the prompts already keep key features central).

Outputs public/assets/bg/<TILE>.png (e.g. A1.png). C2 is already fitted + wired,
so it's skipped.

Run from the repo root:  python3 scripts/process_bg.py
"""
import os
from PIL import Image

REF = "docs/art/reference"
OUT = "public/assets/bg"
W, H = 1920, 1080

TILES = [f"{c}{r}" for c in "ABCD" for r in "1234" if f"{c}{r}" != "C2"]


def cover_fit(im: Image.Image) -> Image.Image:
    im = im.convert("RGB")
    sw, sh = im.size
    scale = max(W / sw, H / sh)
    rw, rh = round(sw * scale), round(sh * scale)
    im = im.resize((rw, rh), Image.LANCZOS)
    left = (rw - W) // 2
    top = (rh - H) // 2
    return im.crop((left, top, left + W, top + H))


def main():
    os.makedirs(OUT, exist_ok=True)
    for tile in TILES:
        src = os.path.join(REF, f"bg_{tile}.png")
        if not os.path.exists(src):
            print(f"  {tile}: MISSING {src}")
            continue
        out = cover_fit(Image.open(src))
        out.save(os.path.join(OUT, f"{tile}.png"))
        print(f"  {tile}: {out.size[0]}x{out.size[1]}")


if __name__ == "__main__":
    main()
