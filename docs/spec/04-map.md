## 4x4 Overworld Map Spec

Use this page to fill in the functional requirements before we generate the 16-bit overworld art.

## Coordinate layout

|        | Col A | Col B | Col C | Col D |
| ------ | ----- | ----- | ----- | ----- |
| Row 1  | A1    | B1    | C1    | D1    |
| Row 2  | A2    | B2    | C2    | D2    |
| Row 3  | A3    | B3    | C3    | D3    |
| Row 4  | A4    | B4    | C4    | D4    |

## Tile requirements

| Tile | Region / biome | Main visual features | Allowed exits | Blocked edges | Challenge / creature notes | Art notes |
| ---- | -------------- | -------------------- | ------------- | ------------- | -------------------------- | --------- |
| A1 | Mountains | Cave entrance the player walks into for a battle vs. a saber-tooth | E | N, S, W | Challenge 5 (part 1) - cave battle vs. saber-tooth | |
| B1 | Mountains | | W, E | N, S | Sloth present; no challenge | |
| C1 | Forest | | E, W | N, S | Challenge 2 - collect berries | |
| D1 | Forest | | W, S | N, E | | |
| A2 | Lake | Fish in the lake; player can wade into the water to catch them | S, E | N, W | Fish in the lake; sloth on land (leave a walkable path) | |
| B2 | River | River the player can wade into to grab fish (usually only 2-3 on screen) | E, W | N, S | Fish in the river | |
| C2 | Settlement | Starting area / town where the game begins; NPCs walk around and can be talked to | E, W | N, S | Starting point - no creatures (townsfolk nearby, not shown on map) | |
| D2 | Forest | | W, N | S, E | | |
| A3 | Plains | | N, E, S | W | | See note - exits corrected for connectivity |
| B3 | Forest | Sticks lying on the ground to pick up (keep it simple) | E, W | N, S | Challenges 1 & 3 - find sticks | |
| C3 | Forest | | E, W, S | N | | |
| D3 | Cave | Small stones on the ground to pick up | W, S | N, E | Challenge 3 - find stones | |
| A4 | Plains | Open plains with one big mammoth roaming; player has to battle it | N, E | W, S | Challenge 5 (part 2) - mammoth battle | |
| B4 | Plains | | E, W | N, S | | |
| C4 | River | River the player can wade into to grab fish (1-2 floating on screen) | N, E, W | S | | |
| D4 | Beach | Fish in the ocean the player can grab; sloth here to talk to | W, N | S, E | Fish; sloth present | |

## Exit shorthand

Use these letters in "Allowed exits" and "Blocked edges":

N = north  
E = east  
S = south  
W = west

Example:

A1 allowed exits: E  
B1 allowed exits: W, E  
C1 allowed exits: W, E, S

## Movement checklist

After the exits are filled in, check that every connection works both ways.

- If A1 exits east, B1 should exit west.
- If D1 exits south, D2 should exit north.
- If a tile has no exit on an edge, the art should imply a barrier: mountains, dense trees, water, cliffs, coastline, rocks, or cave walls.

## Global art direction

Style: 16-bit top-down overworld map, inspired by the original Legend of Zelda, but not a copy.  
Output: each tile as its own 1920x1080 screen.  
Text labels: none.  
Grid lines: none; it should feel like one continuous overworld.  
Movement: implied visually through paths, bridges, forest openings, cave mouths, mountain passes, rivers, cliffs, coastline, and dense trees.  
Palette: a cohesive 16-bit palette (recommend ~16–24 colours).

## Aspect ratio and export requirements

The full reference map must be a 4x4 grid of 16:9 screens, so the overall map is also 16:9. Do not generate a square map.

Each individual tile should be designed as a 1920 × 1080 screen.

Full master map size should be 7680 × 4320:

- 4 columns × 1920 = 7680 px wide
- 4 rows × 1080 = 4320 px tall

For chat previews, generate a scaled-down 16:9 version of the full map.

For development later, export sixteen separate 1920 × 1080 images: A1 through D4.

Routes should visibly cross tile boundaries exactly where exits exist. Example: A1 exits east and B1 exits west, so there should be a clear mountain pass crossing the A1/B1 boundary. Even if movement is handled in code, the art should still make walkable routes visually obvious.
