#!/usr/bin/env python3
"""
Pack Larry's individual animation frames into uniform, feet-registered sprite
sheets for Phaser. (Replaces the old auto-slicing approach, which mis-cut the
combined strips and caused frame overlap.)

Inputs (docs/art/reference/), each a single transparent frame:
  larry_idle.png                                   -> idle  (1 frame)
  larry_walk_1.png  .. larry_walk_3.png            -> walk  (3 frames)
  larry_punch_1.png .. larry_punch_2.png           -> punch (2 frames)
  larry_spear_1.png .. larry_spear_2.png           -> spear (2 frames)

Outputs (public/assets/sprites/), all sharing ONE cell size:
  larry.png (idle) · larry_walk.png · larry_punch.png · larry_spear.png

Why the special handling:
  * "Body height" is measured as head-top→feet EXCLUDING a thin raised weapon
    (the spear held above the head is a narrow column, so it's ignored). Every
    frame is scaled so that body height matches the tallest frame's — this stops
    Larry visibly shrinking on the punch-thrust frame, while still giving the
    raised-spear frame headroom in the cell.
  * Frames are placed feet-centre at the cell centre-x and feet on the cell
    bottom, so a Player origin of (0.5, 1) keeps every animation aligned with no
    jitter, and flipX mirrors cleanly (the sideways spear thrust reaches into the
    padding, which becomes the left side when facing left).

Run from the repo root:  python3 scripts/process_larry.py
Then update PLAYER.FRAME_W/FRAME_H/BODY_PX + WALK/PUNCH/SPEAR_FRAMES in
src/config/gameConfig.ts and the larry-* frame sizes in assetManifest.ts to the
printed cell size.
"""
import math
import os
from PIL import Image

REF = "docs/art/reference"
OUT = "public/assets/sprites"

ANIMS = {
    "idle": (["larry_idle.png"], "larry.png"),
    "walk": (["larry_walk_1.png", "larry_walk_2.png", "larry_walk_3.png"], "larry_walk.png"),
    "punch": (["larry_punch_1.png", "larry_punch_2.png"], "larry_punch.png"),
    "spear": (["larry_spear_1.png", "larry_spear_2.png"], "larry_spear.png"),
}

ALPHA = 40          # a pixel counts as opaque above this alpha
FEET_BAND = 0.12    # bottom fraction of a frame used to find the feet centre-x
BODY_MIN_FRAC = 0.16  # a row is "body" (not thin weapon) if this frac of its width is opaque


def crop(im):
    im = im.convert("RGBA")
    bbox = im.getchannel("A").getbbox()
    return im.crop(bbox) if bbox else im


def opaque_cols_in_row(px, w, y):
    return sum(1 for x in range(w) if px[x, y][3] > ALPHA)


def body_top(im):
    """First row (from top) where Larry's body/head begins — i.e. the first row
    wide enough to be torso/head rather than a thin raised weapon or arm."""
    w, h = im.size
    px = im.load()
    need = max(24, int(w * BODY_MIN_FRAC))
    for y in range(h):
        if opaque_cols_in_row(px, w, y) >= need:
            return y
    return 0


def feet_cx(im):
    """Horizontal centroid of opaque pixels in the bottom FEET_BAND."""
    w, h = im.size
    px = im.load()
    y0 = int(h * (1.0 - FEET_BAND))
    xs, n = 0.0, 0
    for y in range(y0, h):
        for x in range(w):
            if px[x, y][3] > ALPHA:
                xs += x
                n += 1
    return (xs / n) if n else w / 2.0


def main():
    os.makedirs(OUT, exist_ok=True)

    # Pass 1: crop, measure body height (feet - head_top) and feet centre.
    prepared = {}
    for name, (files, _out) in ANIMS.items():
        frames = []
        for f in files:
            im = crop(Image.open(os.path.join(REF, f)))
            top = body_top(im)
            body_h = im.size[1] - top      # feet at bbox bottom
            frames.append((im, body_h, feet_cx(im)))
        prepared[name] = frames

    target_body = max(b for frames in prepared.values() for (_im, b, _fc) in frames)

    # Pass 2: scale every frame so its body height == target_body, then measure
    # the common cell (feet-centred horizontally, feet on the bottom).
    scaled = {}
    half = 0
    cell_h = 0
    for name, frames in prepared.items():
        out = []
        for im, body_h, fc in frames:
            s = target_body / body_h
            nw, nh = max(1, round(im.size[0] * s)), max(1, round(im.size[1] * s))
            im2 = im.resize((nw, nh), Image.LANCZOS)
            fc2 = fc * s
            out.append((im2, fc2))
            half = max(half, math.ceil(max(fc2, nw - fc2)))
            cell_h = max(cell_h, nh)
        scaled[name] = out

    cell_w = half * 2

    for name, (_files, out_name) in ANIMS.items():
        frames = scaled[name]
        sheet = Image.new("RGBA", (cell_w * len(frames), cell_h), (0, 0, 0, 0))
        for i, (im, fc) in enumerate(frames):
            dx = i * cell_w + (half - round(fc))
            dy = cell_h - im.size[1]  # feet on the cell bottom
            sheet.alpha_composite(im, (dx, dy))
        sheet.save(os.path.join(OUT, out_name))
        print(f"{out_name:16s} {len(frames)} frame(s)")

    print(f"\ncell {cell_w}x{cell_h}  body {target_body}")
    print("-> set PLAYER.FRAME_W=%d FRAME_H=%d BODY_PX=%d  WALK=%d PUNCH=%d SPEAR=%d"
          % (cell_w, cell_h, target_body,
             len(ANIMS['walk'][0]), len(ANIMS['punch'][0]), len(ANIMS['spear'][0])))


if __name__ == "__main__":
    main()
