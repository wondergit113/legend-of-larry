#!/usr/bin/env python3
"""
Pack the mammoth's five transparent frames (still / walk1 / walk2 / attack1 /
attack2) into one uniform sprite sheet for Phaser, feet-registered so the
animation stays planted (no jitter) as frames swap.

Each source frame is a different size, so we:
  1. crop each to its content (alpha) bounding box,
  2. find each frame's "feet" anchor — the horizontal centroid of the opaque
     pixels in the bottom band, plus the ground line (content bottom),
  3. paste every frame into one fixed cell, aligning feet-centre to cell centre-x
     and the ground line to the cell bottom.

Result: public/assets/sprites/mammoth_anim.png — 5 frames wide, one cell each.
Frame order is [still, walk1, walk2, attack1, attack2] → idle=0, walk=1..2,
attack=3..4. Prints the cell size to plug into the manifest + enemy def.

Run from the repo root:  python3 scripts/process_mammoth.py
"""
import math
import os
from PIL import Image

REF = "docs/art/reference"
OUT = "public/assets/sprites"
FRAMES = [
    "Mammoth-still.png",
    "Mammoth-walking-1.png",
    "Mammoth-walking-2.png",
    "Mammoth-attack-1.png",
    "Mammoth-attack-2.png",
]
FEET_BAND = 0.14  # bottom fraction of the frame used to locate the feet centroid


def feet_cx(im: Image.Image) -> float:
    """Horizontal centroid of opaque pixels in the bottom FEET_BAND of the image."""
    w, h = im.size
    px = im.load()
    y0 = int(h * (1.0 - FEET_BAND))
    xs, total = 0.0, 0
    for y in range(y0, h):
        for x in range(w):
            if px[x, y][3] > 40:
                xs += x
                total += 1
    return (xs / total) if total else w / 2.0


def main():
    os.makedirs(OUT, exist_ok=True)
    prepared = []
    for name in FRAMES:
        im = Image.open(os.path.join(REF, name)).convert("RGBA")
        bbox = im.getchannel("A").getbbox()
        im = im.crop(bbox)
        prepared.append((im, feet_cx(im)))

    half = math.ceil(max(max(fc, im.size[0] - fc) for im, fc in prepared))
    cell_w = half * 2
    cell_h = max(im.size[1] for im, _ in prepared)

    sheet = Image.new("RGBA", (cell_w * len(prepared), cell_h), (0, 0, 0, 0))
    for i, (im, fc) in enumerate(prepared):
        w, h = im.size
        dx = i * cell_w + (half - round(fc))
        dy = cell_h - h  # ground line to the cell bottom
        sheet.alpha_composite(im, (dx, dy))

    sheet.save(os.path.join(OUT, "mammoth_anim.png"))
    print(f"mammoth_anim.png  cell {cell_w}x{cell_h}  frames {len(prepared)}")


if __name__ == "__main__":
    main()
