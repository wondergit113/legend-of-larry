#!/usr/bin/env python3
"""
Process HUD/item icons from docs/art/reference into game-ready sprites in
public/assets/sprites.

The heart and item source art already has a transparent background, so all we
do is trim the empty margin (crop to the alpha bounding box) so each icon sits
tight in its texture.

NPC finished sprites are delivered final as "<name>_sprite.png" — they are
copied VERBATIM (no cropping) to the per-character key the game loads
("<name>.png"), since the artist has already framed them.

Run from the repo root:  python3 scripts/process_assets.py
"""
import os
import shutil
from PIL import Image

REF = "docs/art/reference"
OUT = "public/assets/sprites"

# --- icons: transparent already, just crop to the alpha bbox -----------------
# (source filename, output basename)
ICONS = [
    ("Empty Heart@2x.png", "heart_0"),
    ("1_4 Heart@2x.png", "heart_1"),
    ("Half Heart@2x.png", "heart_2"),
    ("3_4 Heart@2x.png", "heart_3"),
    ("Whole Heart@2x.png", "heart_4"),
    ("Fish@0.5x.png", "fish"),
    ("Berries.png", "berry"),
    ("Stone@0.5x.png", "stone"),
    ("Stick@0.5x.png", "stick"),
]

# NPC finished sprites: delivered transparent as "<name>_sprite.png", output to
# the per-character key the manifest/game loads ("<name>.png").
NPCS = ["sha", "amma", "tuk", "ko", "korr", "sid"]


def crop_to_alpha(im: Image.Image) -> Image.Image:
    """Crop to the bounding box of non-transparent pixels."""
    bbox = im.getchannel("A").getbbox()
    return im.crop(bbox) if bbox else im


def main():
    os.makedirs(OUT, exist_ok=True)

    for src, name in ICONS:
        im = Image.open(os.path.join(REF, src)).convert("RGBA")
        out = crop_to_alpha(im)
        out.save(os.path.join(OUT, f"{name}.png"))
        print(f"icon  {name:8s} {out.size[0]}x{out.size[1]}  <- {src}")

    for name in NPCS:
        src = os.path.join(REF, f"{name}_sprite.png")
        if not os.path.exists(src):
            print(f"npc   {name:8s} (skipped — no {name}_sprite.png)")
            continue
        dst = os.path.join(OUT, f"{name}.png")
        shutil.copyfile(src, dst)  # verbatim — the artist already framed these
        w, h = Image.open(dst).size
        print(f"npc   {name:8s} {w}x{h}  <- {name}_sprite.png (verbatim)")


if __name__ == "__main__":
    main()
