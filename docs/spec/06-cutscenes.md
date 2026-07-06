# Cut scenes

> 🎬 **What this page is for.** Concrete ideas for the two bookend cut scenes — the **intro** (Larry falls down a hole into the Stone Age) and the **ending** (the cave-fire choice). As agreed, these are **still images with on-screen text**, not animations — think a short slideshow of painted 16-bit panels with a caption box, with optional tiny touches (a fade, a flicker, a parallax drift) the engine can add cheaply. This slots into the cutscene plan in **Technical Spec** §10 and the endgame flow in **Design** §5.

## Shared approach (read first)

- **Format:** each cut scene is a sequence of **full-screen 1920×1080 still panels** (same authoring size as the map screens) with a **caption / dialogue box** at the bottom. Player taps the action key to advance; a *Skip* prompt sits in the corner.
- **Art style:** match the game — **16-bit, ~16–24 colour palette**, painterly but pixel-art. Larry keeps his sprite-sheet look (off-white shirt with blue hero styling, blue jeans, black shoes, **red scarf**, brown side satchel, blonde tousled hair). See **Characters** for his hex palette.
- **Voice:** British English (`en-GB`), warm and a touch playful, to match the in-game dialogue. Keep captions short — one or two lines per panel.
- **String IDs:** I've given each caption a stable ID (e.g. `CUT_INTRO_01`) so the cutscene player in **Technical Spec** §9 (`IntroCutsceneScene` / `CutsceneScene`) can reference them directly, the same way the dialogue catalogue works.
- **No spoken names for Larry** — he never talks; captions are scene narration, except where Sid speaks at the end.

---

## 1. Intro — "Down the Hole" 🕳️

**Goal:** establish that Larry is an ordinary modern explorer who falls through a hole and wakes in the Stone Age, right by the Settlement (tile **C2**), so the first thing he does is start talking to the tribe. Five or six panels, ~20–30 seconds.

| Panel | String ID | Still image (prompt-ready) | On-screen caption |
| --- | --- | --- | --- |
| 1 | `CUT_INTRO_01` | Wide shot of present-day Larry mid-stride across a green hillside / woodland edge, satchel at his side, sunny sky. Reads clearly as "modern, ordinary day". | "Larry was just out for a wander, same as any other day." |
| 2 | `CUT_INTRO_02` | Close-ish shot: Larry peering down at a strange dark hole in the ground, half-hidden by grass and roots, a faint glow coming from inside. | "...until the ground had other ideas." |
| 3 | `CUT_INTRO_03` | The edge gives way — Larry tipping forward, arms out, scarf flying up, about to drop. Dust and pebbles tumbling in with him. | "Oh—!" |
| 4 | `CUT_INTRO_04` | The fall: Larry tumbling down a swirling tunnel of light and rock — a time-portal feel. Layered rings/strata in the wall could hint at ages rushing past (optional tiny parallax drift if cheap). | "Down, and down, and a very long way back..." |
| 5 | `CUT_INTRO_05` | Impact/landing: Larry sat dazed on prehistoric grass, birds (or a curious sloth silhouette) nearby. Behind him, the **Settlement (C2)** — huts, a few townsfolk, mountains on the horizon. Bright Stone Age morning. | "...and landed somewhere very, very old." |
| 6 | `CUT_INTRO_06` | **Title card.** Larry small in frame, standing and dusting himself off, the tribe ahead of him. Game logo overlaid: *Legend of Larry*. | *Legend of Larry* — "Best go and say hello." |

> 💡 **Hand-off note:** the final panel should leave Larry standing at the Settlement so the cutscene can hand straight to `OverworldScene` on tile **C2** with no jarring jump. Optional: a one-line "How to play" hint (move with arrows, action key to talk) can appear after the title card rather than cluttering the story panels.

---

## 2. Endgame — "The Cave Fire" 🔥

**Trigger:** all five challenges complete → Larry is **auto-transported** to the seaside cave fire (no walking back — see **Design** §5). **Sid** is waiting and poses the big question: stay nomadic, or learn to farm? This maps to the `END_QUESTION` / `END_NOMADIC` / `END_FARMING` strings in **Characters**.

### 2a. Setup panels (lead into the choice)

| Panel | String ID | Still image (prompt-ready) | On-screen caption |
| --- | --- | --- | --- |
| 1 | `CUT_END_01` | Interior of a seaside cave at dusk: warm campfire glow, sea visible through the mouth of the cave, Larry stepping in. Sid the sloth sat by the fire. | "With the tribe fed, armed, warm and safe, Larry followed the firelight to a cave by the sea." |
| 2 | `CUT_END_02` | Closer on Sid by the fire, gentle expression, fire lighting both their faces. Larry seated opposite. | Sid: "You've done it all, Larry. Now there's just one last question." *(**`END_QUESTION`**)* |
| 3 | `CUT_END_03` | Same scene, but the fire splits the frame into a subtle two-path image: left side a herd/tents under open sky (wandering), right side neat green crop rows and a hut (settling). Keeps it readable as a choice. | Sid: "Will you keep wandering the land as your tribe always has... or stay, and learn to grow your food from the earth?" |
| 4 | `CUT_END_CHOICE` | Choice prompt UI over the fire scene: two options. | ► **Stay nomadic**     ► **Learn to farm** |

### 2b. Ending A — Nomadic (restart)

| Panel | String ID | Still image | On-screen caption |
| --- | --- | --- | --- |
| A1 | `CUT_END_NOMADIC` | The tribe on the move at dawn — silhouettes walking toward distant hills, Larry among them, scarf in the wind. Hopeful, open-road feel. | "And so the tribe wandered on, as they always had — over the next hill, and the next... " |
| A2 | `CUT_END_NOMADIC_LOOP` | Quick fade to the same portal-light as the intro (call-back), implying the story begins again. | "...with adventures still to come."  *(engine restarts the game)* |

### 2c. Ending B — Farming (credits → The End)

| Panel | String ID | Still image | On-screen caption |
| --- | --- | --- | --- |
| B1 | `CUT_END_FARMING` | A settled scene: the once-nomadic tribe now beside a permanent shelter, tidy crop rows, smoke from a hearth, the saber-tooth and mammoth long behind them. Larry looking out over it, content. | "Larry stayed. The tribe planted seeds, raised a home, and never went hungry again — the very first step out of the Stone Age." |
| B2 | `CUT_END_CAVE_ART` | **The children's cave drawings.** Sha and Ko knelt at the cave wall by the firelight, painting Larry's story in ochre and charcoal: a little stick-Larry beside a crackling fire, jabbing a spear at the striped saber-tooth, the woolly mammoth hunt, and the new shelter standing tall. Read clearly as childlike 16-bit "cave paintings". | "Sha and Ko had been busy too — daubing Larry's adventures onto the cave wall, so the tribe would never forget the stranger who fell from the sky." |
| B3 | `CUT_END_CAVE_ART_PAN` | Slow pan / second still across the finished wall of drawings — fire, berries, spears, saber-tooth, mammoth, shelter, all in a row — Larry's whole journey told in cave art. (Optional cheap parallax pan.) | "Every challenge, painted in a row — the whole legend, on a single wall." |
| B4 | `CUT_END_FARMING_LEARN` | Optional 'educational beat' panel: simple before/after — wandering-and-hunting vs settling-and-farming — reinforcing what changed. | "This is how it really happened: when people learned to farm, they could finally settle in one place. (And that changed everything.)" |
| B5 | `CUT_END_CREDITS` | Roll the **Credits** content over a calm farm-at-sunset background. | *(credits scroll)* |
| B6 | `CUT_END_THEEND` | Black (or fading farm) panel. | **The End.** |

> 📌 **Two open questions for you:**
> 1. The farming ending is the natural "win" (it matches the educational goal — learning to farm = leaving the Stone Age). Happy to keep the nomadic choice as a soft restart, or do you want a tiny reward/acknowledgement for it too?
> 2. The intro shows a *modern* Larry falling back in time. The Characters say "falls through a portal" — I've leaned into a hole-that-becomes-a-time-portal so both readings work. Shout if you'd rather it be a plain magical portal with no modern-day opening shot.
