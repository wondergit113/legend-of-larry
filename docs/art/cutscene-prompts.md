# Cutscene Panel Prompts (ChatGPT)

Ready-to-paste ChatGPT (DALL·E / GPT-4o image) prompts for the intro + endgame cutscene
panels, from the [Cut scenes spec](../spec/06-cutscenes.md) and the wired data in
`src/data/cutscenes.ts`. Each prompt is **fully self-contained** — paste one block and go.

## How to use
1. Paste a panel's prompt into ChatGPT and ask for an image.
2. Save it with the **exact filename** in the heading into `docs/art/reference/` (e.g. `cut_intro_01.png`).
3. Tell me which are in — I cover-fit each to 1920×1080, add its `image` key to the panel data,
   wire the manifest + Preload, and replace the placeholder tint (with fades/timing).

## Tips
- **Do it all in ONE ChatGPT conversation** — after your first good Larry, later prompts hold his
  look better (you can even add "same Larry as before").
- **No text in the image** — the engine draws all captions/logos; every prompt forbids text.
- **Aspect:** ask for **landscape 16:9** (DALL·E's widest is ~1792×1024). I cover-fit to 1920×1080,
  so keep key content in the central ~85% and the **bottom ~18% calmer/darker** for the caption bar.

---

# Intro — "Down the Hole"

## CUT_INTRO_01 — ordinary day → `cut_intro_01.png`
```
16-bit pixel-art still illustration in the style of a SNES-era RPG cutscene (The Legend of Zelda: A Link to the Past / Chrono Trigger) — painterly but clearly pixel art, original art, cohesive ~16–24 colour palette, cinematic full-screen panel, landscape 16:9.

LARRY (keep identical in every panel): a cheerful young man with tousled blonde hair, an off-white/cream shirt with blue hero trim, blue jeans, black boots, a bright RED scarf, and a brown leather side satchel.

Scene: a wide establishing shot on a bright ordinary present-day morning — Larry mid-stride across a sunny green hillside at the edge of woodland, satchel at his side, relaxed and carefree, blue sky and soft clouds. Reads clearly as an ordinary afternoon walk.

Keep Larry in the upper two-thirds; leave a calmer, slightly darker band across the bottom ~18% for a caption bar. Fill the frame edge to edge. Do NOT render any text, letters, words, captions, logos, numbers, UI, or borders. Landscape 16:9, as wide as possible. Save as cut_intro_01.png.
```

## CUT_INTRO_02 — the strange hole → `cut_intro_02.png`
```
16-bit pixel-art still illustration in the style of a SNES-era RPG cutscene (A Link to the Past / Chrono Trigger) — painterly but clearly pixel art, original art, ~16–24 colour palette, cinematic full-screen panel, landscape 16:9.

LARRY: tousled blonde hair, off-white shirt with blue trim, blue jeans, black boots, red scarf, brown satchel.

Scene: a closer shot — Larry crouches and peers down at a strange dark hole in the ground, half-hidden by grass and gnarled tree roots, a faint mysterious glow rising from inside. Curiosity and a touch of unease on his face; late-afternoon light.

Keep the subject in the upper two-thirds; calmer, darker band across the bottom ~18% for a caption bar. Fill the frame edge to edge. Do NOT render any text, letters, captions, logos, numbers, UI, or borders. Landscape 16:9, as wide as possible. Save as cut_intro_02.png.
```

## CUT_INTRO_03 — the edge gives way → `cut_intro_03.png`
```
16-bit pixel-art still illustration in the style of a SNES-era RPG cutscene (A Link to the Past / Chrono Trigger) — painterly but clearly pixel art, original art, ~16–24 colour palette, cinematic full-screen panel, landscape 16:9.

LARRY: tousled blonde hair, off-white shirt with blue trim, blue jeans, black boots, red scarf, brown satchel.

Scene: a dynamic action shot — the ground at the hole's edge crumbles and Larry tips forward, arms flung out, red scarf flying up, eyes wide, about to drop in. Dust and pebbles tumble into the dark glowing hole with him. A frozen "Oh—!" moment.

Keep Larry central-upper; calmer, darker band across the bottom ~18% for a caption bar. Fill the frame edge to edge. Do NOT render any text, letters, captions, logos, numbers, UI, or borders. Landscape 16:9, as wide as possible. Save as cut_intro_03.png.
```

## CUT_INTRO_04 — falling through time → `cut_intro_04.png`
```
16-bit pixel-art still illustration in the style of a SNES-era RPG cutscene (A Link to the Past / Chrono Trigger) — painterly but clearly pixel art, original art, ~16–24 colour palette, cinematic full-screen panel, landscape 16:9.

LARRY: tousled blonde hair, off-white shirt with blue trim, blue jeans, black boots, red scarf, brown satchel.

Scene: Larry tumbles head-over-heels down a swirling vertical tunnel of light and rock — a magical time-portal. Glowing concentric rings and layered rock strata rush past on the tunnel walls, as if falling back through the ages. Vertiginous and wondrous; blues, purples and warm golden glints.

Keep Larry central; the swirling tunnel fills the frame; calmer band across the bottom ~18% for a caption bar. Fill the frame edge to edge. Do NOT render any text, letters, captions, logos, numbers, UI, or borders. Landscape 16:9, as wide as possible. Save as cut_intro_04.png.
```

## CUT_INTRO_05 — landing in the Stone Age → `cut_intro_05.png`
```
16-bit pixel-art still illustration in the style of a SNES-era RPG cutscene (A Link to the Past / Chrono Trigger) — painterly but clearly pixel art, original art, ~16–24 colour palette, cinematic full-screen panel, landscape 16:9.

LARRY: tousled blonde hair, off-white shirt with blue trim, blue jeans, black boots, red scarf, brown satchel.

Scene: bright prehistoric morning — Larry sits dazed on lush Stone Age grass, rubbing his head, a curious three-toed sloth and a couple of birds nearby. Behind him: a Stone Age settlement of primitive hide-and-timber huts with distant fur-clad townsfolk and mountains on the horizon. Wondrous "somewhere very, very old" mood.

Keep Larry in the foreground and the settlement mid-ground in the upper two-thirds; calmer band across the bottom ~18% for a caption bar. Fill the frame edge to edge. Do NOT render any text, letters, captions, logos, numbers, UI, or borders. Landscape 16:9, as wide as possible. Save as cut_intro_05.png.
```

## CUT_INTRO_06 — title scene (logo added in-engine) → `cut_intro_06.png`
```
16-bit pixel-art still illustration in the style of a SNES-era RPG cutscene (A Link to the Past / Chrono Trigger) — painterly but clearly pixel art, original art, ~16–24 colour palette, cinematic full-screen TITLE-CARD panel, landscape 16:9.

LARRY: tousled blonde hair, off-white shirt with blue trim, blue jeans, black boots, red scarf, brown satchel.

Scene: a warm, inviting establishing shot — Larry small in the frame, standing and dusting himself off, facing a Stone Age tribe and their hide-and-timber huts ahead of him across a green clearing, mountains beyond, golden morning light. A hopeful "here we go" composition. IMPORTANT: leave the upper-centre sky as generous OPEN, uncluttered space (a game logo is added there later by the engine).

Keep Larry and huts in the lower two-thirds with clear open sky up top; calmer band across the very bottom ~18% for a caption bar. Fill the frame edge to edge. Do NOT render any text, letters, words, captions, logos, numbers, UI, or borders — leave the logo space blank. Landscape 16:9, as wide as possible. Save as cut_intro_06.png.
```

---

# Endgame — "The Cave Fire" (setup)

## CUT_END_01 — the seaside cave → `cut_end_01.png`
```
16-bit pixel-art still illustration in the style of a SNES-era RPG cutscene (A Link to the Past / Chrono Trigger) — painterly but clearly pixel art, original art, ~16–24 colour palette, cinematic full-screen panel, landscape 16:9.

LARRY: tousled blonde hair, off-white shirt with blue trim, blue jeans, black boots, red scarf, brown satchel.
SID: a friendly, sleepy-eyed three-toed sloth with shaggy brown-and-cream fur, long clawed arms and a calm gentle smile.

Scene: the warm interior of a seaside cave at dusk — a campfire glows in the centre, and through the cave mouth the calm sea and a purple-orange sunset are visible. Larry steps in from the entrance; Sid sits contentedly by the fire. Cosy, firelit, contemplative.

Keep the fire and Sid central, Larry entering; calmer, darker band across the bottom ~18% for a caption bar. Fill the frame edge to edge. Do NOT render any text, letters, captions, logos, numbers, UI, or borders. Landscape 16:9, as wide as possible. Save as cut_end_01.png.
```

## CUT_END_02 — Sid by the fire → `cut_end_02.png`
```
16-bit pixel-art still illustration in the style of a SNES-era RPG cutscene (A Link to the Past / Chrono Trigger) — painterly but clearly pixel art, original art, ~16–24 colour palette, cinematic full-screen panel, landscape 16:9.

LARRY: tousled blonde hair, off-white shirt with blue trim, blue jeans, black boots, red scarf, brown satchel.
SID: a friendly three-toed sloth with shaggy brown-and-cream fur, big gentle eyes and a calm, wise smile.

Scene: a closer, intimate two-shot across the campfire — Sid on one side with a gentle, knowing expression, Larry seated opposite, listening. Both faces warmly lit by the flames; soft cave shadows behind. A quiet, meaningful moment.

Keep the two of them either side of the fire in the upper two-thirds; calmer band across the bottom ~18% for a caption bar. Fill the frame edge to edge. Do NOT render any text, letters, captions, logos, numbers, UI, or borders. Landscape 16:9, as wide as possible. Save as cut_end_02.png.
```

## CUT_END_03 — the two paths → `cut_end_03.png`
```
16-bit pixel-art still illustration in the style of a SNES-era RPG cutscene (A Link to the Past / Chrono Trigger) — painterly but clearly pixel art, original art, ~16–24 colour palette, cinematic full-screen panel, landscape 16:9.

LARRY: tousled blonde hair, off-white shirt with blue trim, blue jeans, black boots, red scarf, brown satchel.
SID: a friendly three-toed sloth with shaggy brown-and-cream fur.

Scene: the same firelit seaside cave, but the composition splits into two possible futures. On the LEFT, beyond the fire: a nomadic herd and tents under an open sky (wandering). On the RIGHT: neat green crop rows and a settled hut (farming). Larry and Sid sit small in the foreground at the fire, between the two paths. Clearly readable as a fork in the road.

Keep the two futures left and right in the upper two-thirds, fire and characters lower-centre; calmer band across the bottom ~18% for a caption bar. Fill the frame edge to edge. Do NOT render any text, letters, captions, logos, numbers, UI, or borders. Landscape 16:9, as wide as possible. Save as cut_end_03.png.
```

---

# Ending A — Nomadic

## CUT_END_NOMADIC — the tribe wanders on → `cut_end_nomadic.png`
```
16-bit pixel-art still illustration in the style of a SNES-era RPG cutscene (A Link to the Past / Chrono Trigger) — painterly but clearly pixel art, original art, ~16–24 colour palette, cinematic full-screen panel, landscape 16:9.

Scene: dawn on the open land — the Stone Age tribe walks in silhouette in a line toward distant rolling hills under a big pink-gold sunrise, carrying bundles. Among them walks Larry, recognisable by his bright RED scarf streaming in the wind and his brown satchel. Hopeful, open-road, "the journey continues" feeling.

Keep the hills and sunrise sky in the upper two-thirds with the walking silhouettes along the mid-line; calmer band across the bottom ~18% for a caption bar. Fill the frame edge to edge. Do NOT render any text, letters, captions, logos, numbers, UI, or borders. Landscape 16:9, as wide as possible. Save as cut_end_nomadic.png.
```

## CUT_END_NOMADIC_LOOP — it begins again → `cut_end_nomadic_loop.png`
```
16-bit pixel-art still illustration in the style of a SNES-era RPG cutscene (A Link to the Past / Chrono Trigger) — painterly but clearly pixel art, original art, ~16–24 colour palette, cinematic full-screen panel, landscape 16:9.

Scene: the horizon dissolves into the same swirling blue-and-purple time-portal light as the opening fall — a deliberate call-back implying the adventure begins anew. A small distant silhouette (Larry, red scarf) is caught within the glowing vortex. Dreamlike, cyclical, "to be continued."

Keep the swirling portal filling the frame, subject central; calmer band across the bottom ~18% for a caption bar. Fill the frame edge to edge. Do NOT render any text, letters, captions, logos, numbers, UI, or borders. Landscape 16:9, as wide as possible. Save as cut_end_nomadic_loop.png.
```

---

# Ending B — Farming

## CUT_END_FARMING — the tribe settles → `cut_end_farming.png`
```
16-bit pixel-art still illustration in the style of a SNES-era RPG cutscene (A Link to the Past / Chrono Trigger) — painterly but clearly pixel art, original art, ~16–24 colour palette, cinematic full-screen panel, landscape 16:9.

LARRY: tousled blonde hair, off-white shirt with blue trim, blue jeans, black boots, red scarf, brown satchel.

Scene: a settled homestead at golden hour — the once-nomadic tribe beside a sturdy permanent shelter, tidy green crop rows, smoke curling from a hearth, content villagers tending the fields. Larry stands in the foreground looking out over it all, satisfied and at peace. Warm, hopeful, "they never went hungry again" mood.

Keep the homestead and fields in the upper two-thirds and Larry in the lower foreground; calmer band across the bottom ~18% for a caption bar. Fill the frame edge to edge. Do NOT render any text, letters, captions, logos, numbers, UI, or borders. Landscape 16:9, as wide as possible. Save as cut_end_farming.png.
```

## CUT_END_CAVE_ART — the children paint the wall → `cut_end_cave_art.png`
```
16-bit pixel-art still illustration in the style of a SNES-era RPG cutscene (A Link to the Past / Chrono Trigger) — painterly but clearly pixel art, original art, ~16–24 colour palette, cinematic full-screen panel, landscape 16:9.

Scene: firelit cave interior. Two Stone Age tribe children kneel at the cave wall, painting by firelight — SHA, a short whimsical girl with brown hair in a hide tunic with a small green gem necklace, and KO, a smaller energetic boy in a leopard-spotted hide. They daub Larry's story onto the rock in ochre and charcoal: a little childlike stick-figure hero beside a crackling fire, jabbing a spear at a striped saber-tooth cat, hunting a woolly mammoth, and a tall new shelter. Read clearly as childlike, primitive "cave paintings". Warm orange firelight.

Keep the children and painted wall in the upper two-thirds; calmer band across the bottom ~18% for a caption bar. Fill the frame edge to edge. Do NOT render any text, letters, captions, logos, numbers, UI, or borders (the cave art is simple pictographs, not words). Landscape 16:9, as wide as possible. Save as cut_end_cave_art.png.
```

## CUT_END_CAVE_ART_PAN — the whole legend on the wall → `cut_end_cave_art_pan.png`
```
16-bit pixel-art still illustration in the style of a SNES-era RPG cutscene (A Link to the Past / Chrono Trigger) — painterly but clearly pixel art, original art, ~16–24 colour palette, cinematic full-screen panel, landscape 16:9.

Scene: a wide view along a finished cave wall covered in childlike ochre-and-charcoal cave paintings, telling Larry's whole journey left-to-right in a row: a fire, red berries, spears, a striped saber-tooth cat, a woolly mammoth, and a tall new shelter. Flickering firelight warms the grey rock. Reads clearly as Stone Age cave art — simple picture-symbols, no words.

Keep the row of paintings spanning the upper two-thirds; calmer band across the bottom ~18% for a caption bar. Fill the frame edge to edge. Do NOT render any text, letters, captions, logos, numbers, UI, or borders. Landscape 16:9, as wide as possible. Save as cut_end_cave_art_pan.png.
```

## CUT_END_FARMING_LEARN — before & after (educational) → `cut_end_farming_learn.png`
```
16-bit pixel-art still illustration in the style of a SNES-era RPG cutscene (A Link to the Past / Chrono Trigger) — painterly but clearly pixel art, original art, ~16–24 colour palette, cinematic full-screen panel, landscape 16:9.

Scene: a clear, friendly storybook split image contrasting two ways of life. On the LEFT ("before"): Stone Age people wandering and hunting — following animals across open land with spears, tents packed up. On the RIGHT ("after"): the same people settled and farming — planting and tending crop rows beside a permanent home. A gentle visual contrast between roaming and settling; bright, warm, educational.

Keep the two halves side by side, subjects in the upper two-thirds; calmer band across the bottom ~18% for a caption bar. Fill the frame edge to edge. Do NOT render any text, letters, captions, logos, numbers, UI, or borders. Landscape 16:9, as wide as possible. Save as cut_end_farming_learn.png.
```

---

# Optional extras (nice-to-have, not required by the wired panels)

## CUT_END_CREDITS — credits backdrop → `cut_end_credits.png`
```
16-bit pixel-art still illustration in the style of a SNES-era RPG cutscene (A Link to the Past / Chrono Trigger) — painterly but clearly pixel art, original art, ~16–24 colour palette, full-screen panel, landscape 16:9.

Scene: a calm, mostly-empty Stone Age farm at sunset — the settled village with crop rows, a shelter and a gentle hearth glow under a warm orange-pink sky — composed with lots of open, uncluttered space so scrolling credits text can sit over it. Peaceful and still, low-contrast.

Keep it simple and evenly lit so overlaid text stays readable. Fill the frame edge to edge. Do NOT render any text, letters, captions, logos, numbers, UI, or borders. Landscape 16:9, as wide as possible. Save as cut_end_credits.png.
```

## CUT_END_THEEND — final card → `cut_end_theend.png`
```
16-bit pixel-art still illustration in the style of a SNES-era RPG cutscene (A Link to the Past / Chrono Trigger) — painterly but clearly pixel art, original art, ~16–24 colour palette, full-screen panel, landscape 16:9.

Scene: a simple, near-silhouette final shot of the settled farm at dusk fading toward darkness — quiet and conclusive, with plenty of empty dark space for a "The End" card to be added later by the engine.

Fill the frame edge to edge. Do NOT render any text, letters, captions, logos, numbers, UI, or borders. Landscape 16:9, as wide as possible. Save as cut_end_theend.png.
```

---

### Panel → caption reference (what the engine overlays — do NOT put in the image)
| File | Caption shown by the game |
| --- | --- |
| `cut_intro_01` | "Larry was just out for a wander, same as any other day." |
| `cut_intro_02` | "...until the ground had other ideas." |
| `cut_intro_03` | "Oh—!" |
| `cut_intro_04` | "Down, and down, and a very long way back..." |
| `cut_intro_05` | "...and landed somewhere very, very old." |
| `cut_intro_06` | *LEGEND OF LARRY* — "Best go and say hello." |
| `cut_end_01` | "With the tribe fed, armed, warm and safe, Larry followed the firelight to a cave by the sea." |
| `cut_end_02` | Sid: "You've done it all, Larry. Now there's just one last question." |
| `cut_end_03` | Sid: "Will you keep wandering the land... or stay, and learn to grow your food from the earth?" |
| `cut_end_nomadic` | "And so the tribe wandered on, as they always had — over the next hill, and the next..." |
| `cut_end_nomadic_loop` | "...with adventures still to come." |
| `cut_end_farming` | "Larry stayed. The tribe planted seeds, raised a home, and never went hungry again..." |
| `cut_end_cave_art` | "Sha and Ko had been busy too — daubing Larry's adventures onto the cave wall..." |
| `cut_end_cave_art_pan` | "Every challenge, painted in a row — the whole legend, on a single wall." |
| `cut_end_farming_learn` | "This is how it really happened: when people learned to farm, they could finally settle..." |
