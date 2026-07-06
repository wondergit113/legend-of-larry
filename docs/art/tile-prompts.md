# Tile Background Prompts (bg_A1 … bg_D4)

Ready-to-paste ChatGPT prompts for the 16 overworld screen backgrounds, derived from
the [Map spec](../spec/04-map.md). Each prompt's **EDGES** block is filled in from the
neighbouring tiles so the screens connect into one continuous world.

## How to use
1. Paste one tile's prompt into ChatGPT and ask for an image.
2. Save the result with the exact filename in the heading (e.g. `bg_B3.png`) into
   `docs/art/reference/`.
3. Tell me which ones are in — I cover-fit each to 1920×1080, wire the manifest line,
   and place that screen's collisions/items **in code** (you don't need to author those).

**The 13 to-generate tiles are listed below in the recommended order — just work top to
bottom.** The 3 already-generated tiles are at the very bottom for reference.

## Conventions baked into every prompt
- **Exit paths cross at the CENTRE of their edge** (mid-height for east/west, mid-width
  for north/south) so a tile's path lines up with its neighbour's path. Every prompt's
  EDGES block matches the game's actual wired exits (`src/data/screens.ts`), verified
  bidirectionally — so a path drawn where a prompt says "open" is somewhere you can walk.
- **Blocked edges** are sealed with a barrier matching what's beyond (mountains → cliffs,
  forest → dense trees, water → deep water/ocean, cave → rock, plains → rocky ridge).
- **No people, NPCs or creatures in the art** — characters, enemies and the actual
  collectible sprites are added by the engine on top. You *can* show the feature as
  scenery (a berry bush, sticks on the forest floor, a stony patch) to hint where things
  spawn, but keep that spot and the paths open and walkable.
- 16-bit, ALttP-style 3/4 top-down, ~16–24 colours, no text/UI.
- Render at **1536×1024** (matches the tiles already made); the game fits it to 16:9, so
  keep key features in the central ~80% (a little top/bottom may be cropped).

## Grid (for reference)
| | A | B | C | D |
|---|---|---|---|---|
| **1** | A1 mountains (cave) | B1 mountains | C1 forest (berries) | D1 forest |
| **2** | A2 lake (fish) ✅ | B2 river (fish) ✅ | C2 settlement ✅ | D2 forest |
| **3** | A3 plains | B3 forest (sticks) | C3 forest | D3 cave (stones) |
| **4** | A4 plains (mammoth) | B4 plains | C4 river (fish) | D4 beach (fish) |

`✅ = already generated (C2 wired; A2 & B2 in reference, awaiting wiring).`

---

# Work through these in order (13 tiles)

## 1. B3 — Forest with sticks (Fire/Spears) — `bg_B3.png`
```
16-bit pixel-art top-down overworld screen — one tile of a larger continuous map — in the style of The Legend of Zelda: A Link to the Past (3/4 top-down view), original art, not a copy. Cohesive ~16–24 colour palette.

Scene: a FOREST-floor clearing scattered with fallen STICKS and broken branches lying on the ground (a gathering spot). Tall trees ring the edges; keep the middle an open, walkable grassy floor with a dirt path through it.

EDGES (for seamless continuity with neighbours):
- North edge → blocked (a river lies beyond): sealed by dense trees along a riverbank, with a glimpse of water beyond, no path.
- East edge → continues into more FOREST (C3): a dirt path exits at the CENTRE of the right edge into the trees.
- South edge → blocked (plains lie beyond): sealed by dense trees and hedgerow giving onto grassland, no path.
- West edge → continues into PLAINS (A3): a dirt path enters at the CENTRE of the left edge, the forest thinning to open grass.

Rules: paths that cross the east and west edges must reach the very edge at its CENTRE, one walkable trail wide, to line up with the neighbouring screens. Do NOT include any text, letters, labels, numbers, grid lines, UI, borders/frames, or any people or animals. Fill the frame edge to edge, no margins. Render at 1536×1024 (landscape); keep key features within the central ~80% (top/bottom may be cropped to 16:9). Save as bg_B3.png.
```

## 2. D3 — Cave / rocky ground with stones (Stones) — `bg_D3.png`
```
16-bit pixel-art top-down overworld screen — one tile of a larger continuous map — in the style of The Legend of Zelda: A Link to the Past (3/4 top-down view), original art, not a copy. Cohesive ~16–24 colour palette.

Scene: a rocky CAVE-mouth area — darker stony ground and grey rock walls, with small grey STONES scattered on the ground to collect. A dirt path threads through the rocks; sparse hardy shrubs; a colder, stonier palette than the forest.

EDGES (for seamless continuity with neighbours):
- North edge → blocked (forest lies beyond): sealed by dense trees atop the rocky ground, no path.
- East edge → blocked (the world's edge): sealed by sheer grey rock cliffs, no path.
- South edge → continues toward the BEACH (D4): a dirt path exits at the CENTRE of the bottom edge, rocky ground descending toward sand.
- West edge → continues into FOREST (C3): a dirt path enters at the CENTRE of the left edge, rock giving way to trees.

Rules: paths that cross the south and west edges must reach the very edge at its CENTRE, one walkable trail wide, to line up with the neighbouring screens. Do NOT include any text, letters, labels, numbers, grid lines, UI, borders/frames, or any people or animals. Fill the frame edge to edge, no margins. Render at 1536×1024 (landscape); keep key features within the central ~80% (top/bottom may be cropped to 16:9). Save as bg_D3.png.
```

## 3. C1 — Forest with the berry sycamore (Food) — `bg_C1.png`
```
16-bit pixel-art top-down overworld screen — one tile of a larger continuous map — in the style of The Legend of Zelda: A Link to the Past (3/4 top-down view), original art, not a copy. Cohesive ~16–24 colour palette.

Scene: a leafy FOREST clearing. One tall, broad-leaved old sycamore tree stands prominent, with a berry-laden bush beneath it (a foraging spot). A dirt path winds through; keep open walkable grass around the bush.

EDGES (for seamless continuity with neighbours):
- North edge → blocked (the world's edge): sealed by impassably dense trees, no path.
- East edge → continues into more FOREST (D1): a dirt path exits at the CENTRE of the right edge into the trees.
- South edge → blocked (the settlement lies beyond): sealed by dense trees and hedgerow, no path.
- West edge → continues into MOUNTAINS (B1): a dirt path enters at the CENTRE of the left edge, the forest thinning toward grey rocky ground.

Rules: paths that cross the east and west edges must reach the very edge at its CENTRE, one walkable trail wide, to line up with the neighbouring screens. Do NOT include any text, letters, labels, numbers, grid lines, UI, borders/frames, or any people or animals. Fill the frame edge to edge, no margins. Render at 1536×1024 (landscape); keep key features within the central ~80% (top/bottom may be cropped to 16:9). Save as bg_C1.png.
```

## 4. A1 — Mountains + saber-tooth cave — `bg_A1.png`
```
16-bit pixel-art top-down overworld screen — one tile of a larger continuous map — in the style of The Legend of Zelda: A Link to the Past (3/4 top-down view), original art, not a copy. Cohesive ~16–24 colour palette.

Scene: a rugged MOUNTAINS screen of grey rocky crags and slopes. Set into the rock face is a prominent dark CAVE MOUTH (a black entrance the player can walk into). A dirt mountain trail winds toward the cave and toward the eastern pass. Sparse hardy shrubs and scattered boulders; cold, stony palette.

EDGES (for seamless continuity with neighbours):
- North edge → blocked (the world's edge): sealed by a wall of tall grey rocky cliffs, no path.
- East edge → continues into more MOUNTAINS (B1): a dirt mountain trail exits at the CENTRE of the right edge into a rocky pass.
- South edge → blocked (a lake lies beyond): sealed by steep rocky cliffs above the water, no path.
- West edge → blocked (the world's edge): sealed by tall grey rocky cliffs, no path.

Rules: the path that crosses the east edge must reach the very edge at its CENTRE, one walkable trail wide, to line up with the neighbouring screen. Do NOT include any text, letters, labels, numbers, grid lines, UI, borders/frames, or any people or animals. Fill the frame edge to edge, no margins. Render at 1536×1024 (landscape); keep key features within the central ~80% (top/bottom may be cropped to 16:9). Save as bg_A1.png.
```

## 5. A4 — Plains where the mammoth roams (Hunt) — `bg_A4.png`
```
16-bit pixel-art top-down overworld screen — one tile of a larger continuous map — in the style of The Legend of Zelda: A Link to the Past (3/4 top-down view), original art, not a copy. Cohesive ~16–24 colour palette.

Scene: wide open grassy PLAINS — a big, mostly empty grassland with room for a large beast to roam. Scattered grass tufts and a few rocks, a dirt path crossing. Keep the centre very open and uncluttered.

EDGES (for seamless continuity with neighbours):
- North edge → continues into more PLAINS (A3): a dirt path exits at the CENTRE of the top edge, grassland carrying on.
- East edge → continues into more PLAINS (B4): a dirt path exits at the CENTRE of the right edge, grassland carrying on.
- South edge → blocked (the world's edge): sealed by a low rocky ridge and thick scrub, no path.
- West edge → blocked (the world's edge): sealed by a low rocky ridge and thick scrub, no path.

Rules: paths that cross the north and east edges must reach the very edge at its CENTRE, one walkable trail wide, to line up with the neighbouring screens. Do NOT include any text, letters, labels, numbers, grid lines, UI, borders/frames, or any people or animals. Fill the frame edge to edge, no margins. Render at 1536×1024 (landscape); keep key features within the central ~80% (top/bottom may be cropped to 16:9). Save as bg_A4.png.
```

## 6. C4 — River toward the coast (fish) — `bg_C4.png`
```
16-bit pixel-art top-down overworld screen — one tile of a larger continuous map — in the style of The Legend of Zelda: A Link to the Past (3/4 top-down view), original art, not a copy. Cohesive ~16–24 colour palette.

Scene: a RIVER screen — a river with lighter SHALLOW wadeable stretches where a couple of fish swim, heading toward the coast to the east. Grassy banks with a dirt path, reeds and stones.

EDGES (for seamless continuity with neighbours):
- North edge → continues into FOREST (C3): a dirt path on the bank exits at the CENTRE of the top edge toward trees.
- East edge → continues toward the BEACH (D4): the river widens at the CENTRE of the right edge as it heads to the sea.
- South edge → blocked (the world's edge): the river broadens into deep water, impassable, no path.
- West edge → continues into PLAINS (B4): a dirt path on the bank enters at the CENTRE of the left edge from open grass.

Rules: the path/river crossings at the north, east and west edges must reach the very edge at its CENTRE to line up with the neighbouring screens. Do NOT include any text, letters, labels, numbers, grid lines, UI, borders/frames, or any people or animals. Fill the frame edge to edge, no margins. Render at 1536×1024 (landscape); keep key features within the central ~80% (top/bottom may be cropped to 16:9). Save as bg_C4.png.
```

## 7. D4 — Beach / coastline (fish; Sid roams here) — `bg_D4.png`
```
16-bit pixel-art top-down overworld screen — one tile of a larger continuous map — in the style of The Legend of Zelda: A Link to the Past (3/4 top-down view), original art, not a copy. Cohesive ~16–24 colour palette.

Scene: a sandy BEACH / coastline meeting the SEA — a strip of walkable sand and grass along the top, the ocean filling the lower portion, with lighter SHALLOW shallows where fish swim. Driftwood, rocks and shells; a dirt path along the sand.

EDGES (for seamless continuity with neighbours):
- North edge → continues into rocky CAVE land (D3): a dirt path exits at the CENTRE of the top edge, sand rising toward grey rock.
- East edge → blocked (the world's edge): sealed by open ocean, impassable, no path.
- South edge → blocked (the world's edge): sealed by open ocean, impassable, no path.
- West edge → continues toward a RIVER (C4): the shoreline and a dirt path carry on at the CENTRE of the left edge where a river meets the sea.

Rules: the path crossings at the north and west edges must reach the very edge at its CENTRE to line up with the neighbouring screens. Do NOT include any text, letters, labels, numbers, grid lines, UI, borders/frames, or any people or animals. Fill the frame edge to edge, no margins. Render at 1536×1024 (landscape); keep key features within the central ~80% (top/bottom may be cropped to 16:9). Save as bg_D4.png.
```

## 8. B1 — Mountain pass (Sid roams here) — `bg_B1.png`
```
16-bit pixel-art top-down overworld screen — one tile of a larger continuous map — in the style of The Legend of Zelda: A Link to the Past (3/4 top-down view), original art, not a copy. Cohesive ~16–24 colour palette.

Scene: a MOUNTAIN pass — grey rocky crags around a grassy clearing, with a winding dirt trail crossing west-to-east between the peaks. Boulders and tough shrubs; keep the centre open and walkable.

EDGES (for seamless continuity with neighbours):
- North edge → blocked (the world's edge): sealed by tall grey rocky cliffs, no path.
- East edge → continues into FOREST (C1): a dirt trail exits at the CENTRE of the right edge, the rock giving way to the first trees.
- South edge → blocked (a river lies beyond): sealed by rocky cliffs above the water, no path.
- West edge → continues into MOUNTAINS (A1): a dirt mountain trail enters at the CENTRE of the left edge from a rocky pass.

Rules: paths that cross the east and west edges must reach the very edge at its CENTRE, one walkable trail wide, to line up with the neighbouring screens. Do NOT include any text, letters, labels, numbers, grid lines, UI, borders/frames, or any people or animals. Fill the frame edge to edge, no margins. Render at 1536×1024 (landscape); keep key features within the central ~80% (top/bottom may be cropped to 16:9). Save as bg_B1.png.
```

## 9. D1 — Forest fork — `bg_D1.png`
```
16-bit pixel-art top-down overworld screen — one tile of a larger continuous map — in the style of The Legend of Zelda: A Link to the Past (3/4 top-down view), original art, not a copy. Cohesive ~16–24 colour palette.

Scene: a leafy FOREST screen with a dirt path forking through tall trees; dappled clearings, ferns and undergrowth; open walkable ground along the path.

EDGES (for seamless continuity with neighbours):
- North edge → blocked (the world's edge): sealed by impassably dense trees, no path.
- East edge → blocked (the world's edge): sealed by impassably dense trees, no path.
- South edge → continues into more FOREST (D2): a dirt path exits at the CENTRE of the bottom edge into the trees.
- West edge → continues into more FOREST (C1): a dirt path enters at the CENTRE of the left edge from the trees.

Rules: paths that cross the south and west edges must reach the very edge at its CENTRE, one walkable trail wide, to line up with the neighbouring screens. Do NOT include any text, letters, labels, numbers, grid lines, UI, borders/frames, or any people or animals. Fill the frame edge to edge, no margins. Render at 1536×1024 (landscape); keep key features within the central ~80% (top/bottom may be cropped to 16:9). Save as bg_D1.png.
```

## 10. D2 — Forest — `bg_D2.png`
```
16-bit pixel-art top-down overworld screen — one tile of a larger continuous map — in the style of The Legend of Zelda: A Link to the Past (3/4 top-down view), original art, not a copy. Cohesive ~16–24 colour palette.

Scene: a dense FOREST screen with a winding dirt path; tall trees, undergrowth and dappled clearings; open walkable ground along the path.

EDGES (for seamless continuity with neighbours):
- North edge → continues into more FOREST (D1): a dirt path exits at the CENTRE of the top edge into the trees.
- East edge → blocked (the world's edge): sealed by impassably dense trees, no path.
- South edge → blocked (rocky cave land beyond): sealed by grey rocky cliffs and boulders, no path.
- West edge → continues toward the SETTLEMENT (C2): a dirt path enters at the CENTRE of the left edge from a grassy clearing-edge.

Rules: paths that cross the north and west edges must reach the very edge at its CENTRE, one walkable trail wide, to line up with the neighbouring screens. Do NOT include any text, letters, labels, numbers, grid lines, UI, borders/frames, or any people or animals. Fill the frame edge to edge, no margins. Render at 1536×1024 (landscape); keep key features within the central ~80% (top/bottom may be cropped to 16:9). Save as bg_D2.png.
```

## 11. A3 — Plains — `bg_A3.png`
```
16-bit pixel-art top-down overworld screen — one tile of a larger continuous map — in the style of The Legend of Zelda: A Link to the Past (3/4 top-down view), original art, not a copy. Cohesive ~16–24 colour palette.

Scene: open grassy PLAINS — rolling grassland with a dirt path crossing; scattered rocks, grass tufts and the odd shrub. Wide and open.

EDGES (for seamless continuity with neighbours):
- North edge → continues toward the LAKE (A2): a dirt path exits at the CENTRE of the top edge, the grass running up to a hint of water/reeds.
- East edge → continues into FOREST (B3): a dirt path exits at the CENTRE of the right edge toward the first trees.
- South edge → continues into more PLAINS (A4): a dirt path exits at the CENTRE of the bottom edge, grassland carrying on.
- West edge → blocked (the world's edge): sealed by a low rocky ridge and thick scrub, no path.

Rules: paths that cross the north, east and south edges must reach the very edge at its CENTRE, one walkable trail wide, to line up with the neighbouring screens. Do NOT include any text, letters, labels, numbers, grid lines, UI, borders/frames, or any people or animals. Fill the frame edge to edge, no margins. Render at 1536×1024 (landscape); keep key features within the central ~80% (top/bottom may be cropped to 16:9). Save as bg_A3.png.
```

## 12. C3 — Forest crossroads — `bg_C3.png`
```
16-bit pixel-art top-down overworld screen — one tile of a larger continuous map — in the style of The Legend of Zelda: A Link to the Past (3/4 top-down view), original art, not a copy. Cohesive ~16–24 colour palette.

Scene: a FOREST crossroads — dirt paths meeting among tall trees and undergrowth, with small clearings and open, walkable ground.

EDGES (for seamless continuity with neighbours):
- North edge → blocked (the settlement lies beyond): sealed by dense trees and hedgerow behind the village, no path.
- East edge → continues into rocky CAVE land (D3): a dirt path exits at the CENTRE of the right edge, trees giving way to grey rock.
- South edge → continues toward a RIVER (C4): a dirt path exits at the CENTRE of the bottom edge toward water.
- West edge → continues into more FOREST (B3): a dirt path enters at the CENTRE of the left edge from the trees.

Rules: paths that cross the east, south and west edges must reach the very edge at its CENTRE, one walkable trail wide, to line up with the neighbouring screens. Do NOT include any text, letters, labels, numbers, grid lines, UI, borders/frames, or any people or animals. Fill the frame edge to edge, no margins. Render at 1536×1024 (landscape); keep key features within the central ~80% (top/bottom may be cropped to 16:9). Save as bg_C3.png.
```

## 13. B4 — Plains — `bg_B4.png`
```
16-bit pixel-art top-down overworld screen — one tile of a larger continuous map — in the style of The Legend of Zelda: A Link to the Past (3/4 top-down view), original art, not a copy. Cohesive ~16–24 colour palette.

Scene: open grassy PLAINS with a dirt path crossing west-to-east; scattered rocks, tufts and shrubs; wide and open.

EDGES (for seamless continuity with neighbours):
- North edge → blocked (forest lies beyond): sealed by dense trees along the top, no path.
- East edge → continues toward a RIVER (C4): a dirt path exits at the CENTRE of the right edge toward water.
- South edge → blocked (the world's edge): sealed by a low rocky ridge and scrub, no path.
- West edge → continues into more PLAINS (A4): a dirt path enters at the CENTRE of the left edge, grassland carrying on.

Rules: paths that cross the east and west edges must reach the very edge at its CENTRE, one walkable trail wide, to line up with the neighbouring screens. Do NOT include any text, letters, labels, numbers, grid lines, UI, borders/frames, or any people or animals. Fill the frame edge to edge, no margins. Render at 1536×1024 (landscape); keep key features within the central ~80% (top/bottom may be cropped to 16:9). Save as bg_B4.png.
```

---

# Already generated (for reference)

## A2 — Lake (fish; Sid roams here) — `bg_A2.png` ✅ *(in reference, awaiting wiring)*
```
16-bit pixel-art top-down overworld screen — one tile of a larger continuous map — in the style of The Legend of Zelda: A Link to the Past (3/4 top-down view), original art, not a copy. Cohesive ~16–24 colour palette.

Scene: a LAKE screen — a large body of blue water filling much of the view, with a lighter SHALLOW shore band where fish swim. A walkable grassy bank and a dirt path run along the land side (keep a clear land route, do not wall the player out). Reeds, rocks and a little sand at the water's edge.

EDGES (for seamless continuity with neighbours):
- North edge → blocked (mountains lie beyond): sealed by grey rocky cliffs at the mountains' base, no path.
- East edge → continues into a RIVER (B2): the lake water and a grassy bank carry on at the CENTRE of the right edge, as if feeding a river.
- South edge → continues into PLAINS (A3): a dirt path on the grassy bank exits at the CENTRE of the bottom edge toward open grassland.
- West edge → blocked (the world's edge): the lake extends into deep water, impassable, no path.

Rules: the bank/water continuity at the east edge and the path at the south edge must reach the very edge at its CENTRE to line up with the neighbouring screens. Do NOT include any text, letters, labels, numbers, grid lines, UI, borders/frames, or any people or animals. Fill the frame edge to edge, no margins. Render at 1536×1024 (landscape); keep key features within the central ~80% (top/bottom may be cropped to 16:9). Save as bg_A2.png.
```

## B2 — River (fish) — `bg_B2.png` ✅ *(in reference, awaiting wiring)*
```
16-bit pixel-art top-down overworld screen — one tile of a larger continuous map — in the style of The Legend of Zelda: A Link to the Past (3/4 top-down view), original art, not a copy. Cohesive ~16–24 colour palette.

Scene: a RIVER screen — a river flowing north-west to south across the view, with lighter SHALLOW wadeable stretches where fish swim. Grassy banks along the top and bottom with a dirt path.

EDGES (for seamless continuity with neighbours):
- North edge → blocked (mountains lie beyond): sealed by grey rocky cliffs where the river emerges, no path.
- East edge → continues toward the SETTLEMENT (C2): the dirt path carries on at the CENTRE of the right edge, banks turning to tended grass.
- South edge → blocked (forest lies beyond): sealed by dense trees along the bank, no path.
- West edge → continues into the LAKE (A2): the river water and grassy bank carry on at the CENTRE of the left edge toward open water.

Rules: the river/path crossings at the east and west edges must reach the very edge at its CENTRE to line up with the neighbouring screens. Do NOT include any text, letters, labels, numbers, grid lines, UI, borders/frames, or any people or animals. Fill the frame edge to edge, no margins. Render at 1536×1024 (landscape); keep key features within the central ~80% (top/bottom may be cropped to 16:9). Save as bg_B2.png.
```

## C2 — Settlement — `bg_C2.png` ✅ *(done + wired)*
```
16-bit pixel-art top-down overworld screen — one tile of a larger continuous map — in the style of The Legend of Zelda: A Link to the Past (3/4 top-down view), original art, not a copy. Cohesive ~16–24 colour palette.

Scene: the tribe's SETTLEMENT (the game's starting village) — a small Stone Age camp in a grassy clearing: a handful of primitive rounded huts (timber, thatch and hide) around a central open green with one larger chieftain's hut, packed-dirt paths linking them, ringed by a low woven-stick fence and shrubs.

EDGES:
- North edge → blocked (forest beyond): sealed by dense trees and hedgerow, no path.
- East edge → continues into FOREST (D2): a dirt path exits at the CENTRE of the right edge into the trees.
- South edge → blocked (forest beyond): sealed by dense trees and hedgerow, no path.
- West edge → continues toward a RIVER (B2): a dirt path exits at the CENTRE of the left edge toward water.

Rules: keep the central area open and walkable for characters. East/west paths reach the edge at its CENTRE. No text, UI, characters. Fill the frame edge to edge. Render at 1536×1024. Save as bg_C2.png.
```
