# Cave Interior Prompts

Two top-down cave-interior tiles. Save each into `docs/art/reference/` with the
filename in its heading; tell me when they're in and I'll cover-fit to 1920×1080
and wire them (the saber cave → the CombatScene background; the D3 cave → its
room / credits use).

Shared design (baked into both prompts):
- **Top-down** (¾) view, 16-bit pixel art, ALttP style — matches the game.
- **Dark cave**, **dark-dirt floor**, wide and **open in the middle (no obstacles)**.
- **Rock walls frame the top and both sides**; the **bottom is rock too except a
  narrow gap in the centre** — the entrance/exit, just wide enough to walk through.
- **A little daylight spills in through that bottom entrance**, pooling softly on
  the floor near it; everything deeper in is dim.
- No text, UI, characters, creatures, or items.

---

## Saber-tooth battle cave — `cave_saber.png`
```
16-bit pixel-art TOP-DOWN cave interior (¾ overhead view) in the style of The Legend of Zelda: A Link to the Past — original art, cohesive ~16–24 colour dark palette.

Scene: the inside of a large, gloomy cave — a wide, OPEN arena of bare DARK-DIRT floor with nothing on it (room for a fight). Rugged grey rock walls frame the TOP edge and the LEFT and RIGHT edges, with a few boulders and stalagmites set INTO those walls only. The BOTTOM edge is also rock wall EXCEPT for a single narrow ENTRANCE gap in the centre — just wide enough to walk through — where pale daylight spills in from outside and casts a soft pool of light on the dirt near the opening. Deeper into the cave it grows dark and moody. Cold, shadowy, a little menacing.

Composition: keep the whole central floor open and walkable — obstacles ONLY hug the top and side walls. The lit entrance sits at the CENTRE of the bottom edge. Do NOT include any text, letters, numbers, UI, borders, characters, animals, or loose items. Fill the frame edge to edge. Render at 1536×1024 (landscape); keep key features in the central ~80% (top/bottom may be cropped to 16:9). Save as cave_saber.png.
```

## D3 cave with drawings (credits cave) — `cave_d3.png`
```
16-bit pixel-art TOP-DOWN cave interior (¾ overhead view) in the style of The Legend of Zelda: A Link to the Past — original art, cohesive ~16–24 colour dark palette.

Scene: the inside of a smaller, cosy cave — an OPEN patch of bare DARK-DIRT floor in the middle with nothing on it. Rugged grey rock walls frame the TOP edge and the LEFT and RIGHT edges (the walls sit closer in than a big cavern, so the room feels snug), with a few boulders set into those walls only. On the upper/back rock wall are a FEW primitive cave PAINTINGS in ochre and charcoal — simple childlike pictographs (a little fire, a spear, a beast) — but with plenty of BLANK bare rock wall left beside them for more paintings to be added later. The BOTTOM edge is rock wall EXCEPT for a single narrow ENTRANCE gap in the centre where pale daylight spills in and pools softly on the dirt. Warm, quiet, firelit-cave feel.

Composition: keep the central floor open and walkable — obstacles and the paintings ONLY on the top/side walls, leaving clear blank wall space among them. The lit entrance sits at the CENTRE of the bottom edge. Do NOT include any text, letters, numbers, UI, borders, characters, animals, or loose items (the cave paintings are simple picture-symbols, not words). Fill the frame edge to edge. Render at 1536×1024 (landscape); keep key features in the central ~80% (top/bottom may be cropped to 16:9). Save as cave_d3.png.
```

---

### Notes on wiring
- **`cave_saber.png`** replaces the CombatScene's tinted placeholder — the saber-tooth
  spawns in the open floor and you leave via the bottom entrance, so keeping the bottom-centre
  clear matters.
- **`cave_d3.png`** — D3's cave is currently decorative. If you want it enterable, this becomes
  its interior room; the blank wall space is where the ending's cave-drawings can appear. Tell me
  how you want D3's cave to behave and I'll wire it.
