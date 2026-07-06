# Tile Prompts for ComfyUI / Stable Diffusion (bg_A1 … bg_D4)

SD-format prompts (comma-separated tags, not prose) for generating each of the 16
overworld screens in **ComfyUI**. Edge wording is baked in so the screens connect.
See [comfy-setup steps](#) in chat, and [tile-prompts.md](tile-prompts.md) for the
plain-English version / map reference.

## Recommended settings
- **Model:** an SDXL checkpoint (e.g. Juggernaut XL / DreamShaper XL).
- **Size:** **1344×768** (SDXL-friendly 16:9). I cover-fit to 1920×1080.
- **Sampler:** `dpmpp_2m` · **Scheduler:** `karras` · **Steps:** 28–32 · **CFG:** 5.5–7.
- **Style anchor (IPAdapter):** reference image = `docs/art/reference/bg_C2.png`, weight **~0.6** (your consistency dial — raise to match C2 more, lower for freedom).
- **Seed:** keep one **fixed seed** across all tiles for cohesion; only reroll a bad tile.

## NEGATIVE prompt — paste once, leave it for every tile
```
text, words, letters, numbers, watermark, signature, logo, UI, hud, minimap, frame, border, grid lines, people, person, human, characters, animals, creatures, isometric, side view, perspective, first-person, 3d render, photorealistic, blurry, lowres, jpeg artifacts, deformed, cluttered
```

> Every POSITIVE below already starts with the shared style tags, so you can paste a
> whole block straight into the positive node. Generate at 1344×768, save as the
> `bg_<TILE>.png` filename in the heading, drop into `docs/art/reference/`.

---

## A1 — Mountains + cave  → `bg_A1.png`
```
top-down 2D RPG overworld map screen, 16-bit SNES JRPG pixel art, in the style of The Legend of Zelda A Link to the Past, bird's-eye 3/4 top-down view, cohesive 16-24 colour palette, rugged grey mountains with rocky crags and slopes, a dark cave mouth entrance set into the rock, a winding dirt mountain trail, scattered boulders and hardy shrubs, cold stony palette, dirt path exiting the centre of the right edge into a mountain pass, grey rocky cliffs sealing the top edge, left edge and bottom edge
```

## B1 — Mountain pass  → `bg_B1.png`
```
top-down 2D RPG overworld map screen, 16-bit SNES JRPG pixel art, in the style of The Legend of Zelda A Link to the Past, bird's-eye 3/4 top-down view, cohesive 16-24 colour palette, grey mountain pass with rocky crags around a grassy clearing, a dirt trail crossing left to right, boulders and tough shrubs, open walkable centre, dirt path exiting the centre of the left edge from a rocky pass, dirt path exiting the centre of the right edge toward forest, grey rocky cliffs sealing the top and bottom edges
```

## C1 — Forest with the berry sycamore  → `bg_C1.png`
```
top-down 2D RPG overworld map screen, 16-bit SNES JRPG pixel art, in the style of The Legend of Zelda A Link to the Past, bird's-eye 3/4 top-down view, cohesive 16-24 colour palette, leafy forest clearing, one tall broad-leaved old sycamore tree with a berry bush full of small red berries beneath it, dirt path winding through, open walkable grass around the bush, dirt path exiting the centre of the left edge toward grey rocky mountains, dirt path exiting the centre of the right edge into forest, dense trees sealing the top edge, dense trees and hedgerow sealing the bottom edge
```

## D1 — Forest fork  → `bg_D1.png`
```
top-down 2D RPG overworld map screen, 16-bit SNES JRPG pixel art, in the style of The Legend of Zelda A Link to the Past, bird's-eye 3/4 top-down view, cohesive 16-24 colour palette, leafy forest with a forking dirt path, tall trees, ferns and undergrowth, dappled clearings, open walkable ground, dirt path exiting the centre of the left edge into forest, dirt path exiting the centre of the bottom edge into forest, dense trees sealing the top and right edges
```

## A2 — Lake (fish)  → `bg_A2.png`
```
top-down 2D RPG overworld map screen, 16-bit SNES JRPG pixel art, in the style of The Legend of Zelda A Link to the Past, bird's-eye 3/4 top-down view, cohesive 16-24 colour palette, a large blue lake filling much of the screen, a lighter shallow wadeable shore band with a few fish, a walkable grassy bank and dirt path along the land side, reeds and rocks at the water's edge, water and grassy bank continuing at the centre of the right edge, dirt path exiting the centre of the bottom edge toward grassland, grey rocky cliffs sealing the top edge, deep water sealing the left edge
```

## B2 — River (fish)  → `bg_B2.png`
```
top-down 2D RPG overworld map screen, 16-bit SNES JRPG pixel art, in the style of The Legend of Zelda A Link to the Past, bird's-eye 3/4 top-down view, cohesive 16-24 colour palette, a river flowing left to right across the screen, lighter shallow wadeable stretches with a few fish, grassy banks along the top and bottom, a dirt path with a simple stepping-stone ford, river and path continuing at the centre of the left edge toward a lake, river and path continuing at the centre of the right edge toward a village, grey rocky cliffs sealing the top edge, dense trees sealing the bottom edge
```

## C2 — Settlement ✅ (done — for reference)  → `bg_C2.png`
```
top-down 2D RPG overworld map screen, 16-bit SNES JRPG pixel art, in the style of The Legend of Zelda A Link to the Past, bird's-eye 3/4 top-down view, cohesive 16-24 colour palette, a small Stone Age tribal settlement in a grassy clearing, a cluster of primitive rounded huts of timber thatch and hide around a central open green with one larger chieftain hut, packed-dirt paths, ringed by a low woven-stick fence and shrubs, dirt path exiting the centre of the left edge toward a river, dirt path exiting the centre of the right edge into forest, dense trees and hedgerow sealing the top and bottom edges
```

## D2 — Forest  → `bg_D2.png`
```
top-down 2D RPG overworld map screen, 16-bit SNES JRPG pixel art, in the style of The Legend of Zelda A Link to the Past, bird's-eye 3/4 top-down view, cohesive 16-24 colour palette, dense forest with a winding dirt path, tall trees and undergrowth, dappled clearings, open walkable ground, dirt path exiting the centre of the top edge into forest, dirt path exiting the centre of the left edge toward a grassy clearing, grey rocky cliffs and boulders sealing the bottom edge, dense trees sealing the right edge
```

## A3 — Plains  → `bg_A3.png`
```
top-down 2D RPG overworld map screen, 16-bit SNES JRPG pixel art, in the style of The Legend of Zelda A Link to the Past, bird's-eye 3/4 top-down view, cohesive 16-24 colour palette, open grassy plains, rolling grassland with a dirt path crossing, scattered rocks grass tufts and shrubs, wide and open, dirt path exiting the centre of the top edge toward a lakeshore, dirt path exiting the centre of the right edge toward forest, dirt path exiting the centre of the bottom edge into more grassland, a low rocky ridge sealing the left edge
```

## B3 — Forest with sticks  → `bg_B3.png`
```
top-down 2D RPG overworld map screen, 16-bit SNES JRPG pixel art, in the style of The Legend of Zelda A Link to the Past, bird's-eye 3/4 top-down view, cohesive 16-24 colour palette, a forest-floor clearing scattered with fallen sticks and broken branches lying on the ground, tall trees ringing the edges, open walkable grassy floor in the middle, a dirt path through, dirt path exiting the centre of the left edge toward open plains, dirt path exiting the centre of the right edge into forest, dense trees and a riverbank sealing the top edge, dense trees and hedgerow sealing the bottom edge
```

## C3 — Forest crossroads  → `bg_C3.png`
```
top-down 2D RPG overworld map screen, 16-bit SNES JRPG pixel art, in the style of The Legend of Zelda A Link to the Past, bird's-eye 3/4 top-down view, cohesive 16-24 colour palette, a forest crossroads, dirt paths meeting among tall trees and undergrowth, small clearings, open walkable ground, dirt path exiting the centre of the left edge into forest, dirt path exiting the centre of the right edge toward grey rocky ground, dirt path exiting the centre of the bottom edge toward a river, dense trees and hedgerow sealing the top edge
```

## D3 — Cave / rocky ground with stones  → `bg_D3.png`
```
top-down 2D RPG overworld map screen, 16-bit SNES JRPG pixel art, in the style of The Legend of Zelda A Link to the Past, bird's-eye 3/4 top-down view, cohesive 16-24 colour palette, a rocky cave-mouth area, darker stony ground and grey rock walls, small grey stones scattered on the ground, a dirt path threading through the rocks, sparse hardy shrubs, cold stony palette, dirt path exiting the centre of the left edge toward forest, dirt path exiting the centre of the bottom edge toward a sandy beach, dense trees on rocky ground sealing the top edge, sheer grey rock cliffs sealing the right edge
```

## A4 — Plains (mammoth roams)  → `bg_A4.png`
```
top-down 2D RPG overworld map screen, 16-bit SNES JRPG pixel art, in the style of The Legend of Zelda A Link to the Past, bird's-eye 3/4 top-down view, cohesive 16-24 colour palette, wide open grassy plains, a big mostly empty grassland, scattered grass tufts and a few rocks, a dirt path crossing, very open uncluttered centre, dirt path exiting the centre of the top edge into grassland, dirt path exiting the centre of the right edge into grassland, a low rocky ridge sealing the bottom and left edges
```

## B4 — Plains  → `bg_B4.png`
```
top-down 2D RPG overworld map screen, 16-bit SNES JRPG pixel art, in the style of The Legend of Zelda A Link to the Past, bird's-eye 3/4 top-down view, cohesive 16-24 colour palette, open grassy plains with a dirt path crossing left to right, scattered rocks grass tufts and shrubs, wide and open, dirt path exiting the centre of the left edge into grassland, dirt path exiting the centre of the right edge toward a river, dense trees sealing the top edge, a low rocky ridge sealing the bottom edge
```

## C4 — River toward the coast (fish)  → `bg_C4.png`
```
top-down 2D RPG overworld map screen, 16-bit SNES JRPG pixel art, in the style of The Legend of Zelda A Link to the Past, bird's-eye 3/4 top-down view, cohesive 16-24 colour palette, a river with lighter shallow wadeable stretches and a couple of fish, heading toward the coast, grassy banks with a dirt path, reeds and stones, dirt path on the bank exiting the centre of the top edge toward forest, dirt path exiting the centre of the left edge toward plains, the river widening at the centre of the right edge toward the sea, deep water sealing the bottom edge
```

## D4 — Beach / coastline (fish)  → `bg_D4.png`
```
top-down 2D RPG overworld map screen, 16-bit SNES JRPG pixel art, in the style of The Legend of Zelda A Link to the Past, bird's-eye 3/4 top-down view, cohesive 16-24 colour palette, a sandy beach and coastline meeting the blue sea, a strip of walkable sand and grass along the top, the ocean filling the lower portion, lighter shallow shallows with a few fish, driftwood rocks and shells, a dirt path along the sand, dirt path exiting the centre of the top edge toward grey rocky ground, dirt path exiting the centre of the left edge where a river meets the sea, open ocean sealing the right edge and bottom edge
```
