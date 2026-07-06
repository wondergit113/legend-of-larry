#!/usr/bin/env python3
"""
Pack the saber-tooth's transparent frames (still / walk1 / walk2 / strike1 /
strike2) into one uniform, feet-registered sprite sheet — same approach as the
mammoth (scripts/process_mammoth.py).

The source frames already have an alpha background (the visible "gradient" is
just leftover RGB behind alpha-0 pixels, which Phaser ignores). We floor the
faint edge-glow to fully transparent, crop each frame to content, then align
every frame feet-centre / feet-on-bottom so the animation stays planted.

Result: public/assets/sprites/sabertooth_anim.png — 5 frames wide.
Frame order [still, walk1, walk2, strike1, strike2] → idle=0, walk=1..2,
attack=3..4. Prints the cell size to plug into the manifest + enemy def.

Run from the repo root:  python3 scripts/process_sabertooth.py
"""
import math
import os
from PIL import Image

REF = "docs/art/reference"
OUT = "public/assets/sprites"
FRAMES = [
    "sabertooth_still.png",
    "sabertooth_walk_1.png",
    "sabertooth_walk_2.png",
    "sabertooth_strike_1.png",
    "sabertooth_strike_2.png",
]
ALPHA_FLOOR = 60    # clear pixels fainter than this (kills the soft edge-glow)
FEET_BAND = 0.12    # bottom fraction of a frame used to find the feet centroid


def clean(im):
    """Drop faint/glow pixels to fully transparent, then crop to content."""
    im = im.convert("RGBA")
    px = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            if px[x, y][3] < ALPHA_FLOOR:
                px[x, y] = (0, 0, 0, 0)
    bbox = im.getchannel("A").getbbox()
    return im.crop(bbox) if bbox else im


def feet_cx(im):
    w, h = im.size
    px = im.load()
    y0 = int(h * (1.0 - FEET_BAND))
    xs, n = 0.0, 0
    for y in range(y0, h):
        for x in range(w):
            if px[x, y][3] > 40:
                xs += x
                n += 1
    return (xs / n) if n else w / 2.0


def main():
    os.makedirs(OUT, exist_ok=True)
    prepared = []
    for name in FRAMES:
        im = clean(Image.open(os.path.join(REF, name)))
        prepared.append((im, feet_cx(im)))

    half = math.ceil(max(max(fc, im.size[0] - fc) for im, fc in prepared))
    cell_w = half * 2
    cell_h = max(im.size[1] for im, _ in prepared)

    sheet = Image.new("RGBA", (cell_w * len(prepared), cell_h), (0, 0, 0, 0))
    for i, (im, fc) in enumerate(prepared):
        dx = i * cell_w + (half - round(fc))
        dy = cell_h - im.size[1]  # ground line to the cell bottom
        sheet.alpha_composite(im, (dx, dy))

    sheet.save(os.path.join(OUT, "sabertooth_anim.png"))
    print(f"sabertooth_anim.png  cell {cell_w}x{cell_h}  frames {len(prepared)}")


if __name__ == "__main__":
    main()
