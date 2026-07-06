# Design

> 🎮 **Purpose of this page.** A single, consolidated design brief for the coding agent that will build *Legend of Larry*. It pulls together everything decided across [Map](https://app.notion.com/p/38d5aea68ecf804f8be1cc8ba1d1222c), [Characters](https://app.notion.com/p/38d5aea68ecf80f0982de3e217ab660f), [Challenges](https://app.notion.com/p/38d5aea68ecf802ebfccf1caf93e0ebb) and [Original notes](https://app.notion.com/p/38d5aea68ecf8080b804d44319d1e28f), restates it as concrete build requirements, and flags the open decisions and contradictions that still need resolving before development can start.

**Companion pages:** [Technical Spec](https://app.notion.com/p/79bfa213dde147ea8332a78568540778) (engine & implementation) · [Credits](https://app.notion.com/p/049155b9ed9c4a13bb660b064d0b7746) (placeholder).

## 1. Game summary

- **Working title:** The Legend of Larry: Back to the Stone Age
- **Genre:** 16-bit, top-down adventure — *Legend of Zelda*–style, screen-by-screen overworld (not a copy)
- **Premise:** Larry falls through a portal into the Stone Age and must complete five survival challenges set by a nomadic tribe before he can advance to the next age.
- **Educational goal:** Teach players about the Stone Age and what it took to survive back then.
- **Demo scope:** A playable build containing all 5 challenges + the endgame choice.
- **Language:** All dialogue is British English (`en-GB`).

## 2. Platform & tech

- **Target platform:** Web browser.
- **Engine / framework:** Phaser 3.
- **Input:** Keyboard for now; architect the input layer so **gamepad support** can be added later.
- **Render resolution:** 16:9 at **1920×1080**, with pixel-art scaling. Art is authored at 1920×1080 per screen (see [Map](https://app.notion.com/p/38d5aea68ecf804f8be1cc8ba1d1222c)).

## 3. Core mechanics

### Movement & world structure

- Top-down movement, **4-directional** (arrow keys / d-pad: up/down/left/right).
- World = a **4×4 grid of 16 screens** (full spec in [Map](https://app.notion.com/p/38d5aea68ecf804f8be1cc8ba1d1222c)). Each screen is one 16:9 room.
	- There are caves in some screens that Larry can enter.
- Screen transition fires when Larry crosses an edge that has an **allowed exit**; **blocked edges** are impassable and shown as barriers in the art.
- Per-screen exit table is fully defined in Map; connectivity is bidirectional (see Map's movement checklist).
- **No jumping** (dropped — not needed in a top-down game).

### Controls

- **Move:** arrow keys (d-pad once gamepad support is added).
- **Interact / talk / collect:** a dedicated action key.
- **Attack:** a **separate** dedicated key (uses the spear if crafted, otherwise a bare-handed punch).
- *Suggested keyboard mapping: arrows = move, Z = interact, X = attack — final bindings up to the build.*

### Health / life gauge

- **5 hearts total.** Internally **1 heart = 2 HP**, so Larry has **10 HP**. Hearts display in **quarter-heart increments** (hunger removes quarter-hearts).
- **Hunger:** drains on a **timer — roughly ¼ heart every 5 minutes**. Hunger drain **stops permanently once Challenge 2 (Food / Amma) is complete**.
- **Healing:**
	- **Fish** restores **1 heart** each.
	- The **cooked meal** restores hearts.
- **Death:** at **0 hearts**, Larry **respawns at the Settlement** with all mission progress kept and back to full health.

### Inventory / counters

Track these counts: **sticks, stones, berries, spears (crafted), wool**.

- Dialogue tokens the engine must swap for live counts: `{sticks_remaining}`, `{stones_remaining}`, `{berries_remaining}` (see Characters JSON export).
- Requirements: Fire = 5 sticks + 3 stones; Spears = 5 sticks + 5 stones; Food = 10 berries. **Totals across fire + spears: 10 sticks and 8 stones.**
- **Sticks** and **stones** are each their **own inventory item with no maximum** (Larry can over-collect freely). Fire and Spears both draw from these same counts.

### Items & where to find them (from [Challenges](https://app.notion.com/p/38d5aea68ecf802ebfccf1caf93e0ebb) + [Map](https://app.notion.com/p/38d5aea68ecf804f8be1cc8ba1d1222c))

| Item | Location |
| --- | --- |
| Sticks | Forest **B3** |
| Stones | Cave **D3** |
| Berries | Forest **C1** (the only berry spot) |
| Fish | Lake A2, Rivers B2 / C4, Beach D4 (food/health, not a challenge — grab by punch or spear) |
| Wool | From the mammoth, after the hunt |

### Combat

- **HP model:** 1 heart = 2 HP, so Larry = 5 hearts = **10 HP**. Enemy attacks hit Larry for **2 HP (1 heart) per hit**.
- **Bare-handed (no spear):** each punch does only **1 HP** → saber-tooth **50 HP** (~50 hits) and mammoth **100 HP** (~100 hits): effectively impractical without a weapon.
- **With a spear** (crafted by Tuk): each hit does **10 HP** → **saber-tooth = 5 hits**, **mammoth = 10 hits**.
- **Spears are a permanent weapon** once crafted — they do **not** deplete with use.
- **Locations:** saber-tooth in the Mountains **A1** cave; mammoth in the Plains **A4** (part 2 of the hunt, yields the **wool**).
- *These values supersede the earlier draft numbers; the [Challenges](https://app.notion.com/p/38d5aea68ecf802ebfccf1caf93e0ebb) page has been updated to match.*

### Interaction

- Walk up to an NPC + action button → dialogue.
- **Sid** roams Lake / Mountains / Beach and gives a riddle clue keyed to the **most recently started** mission.

## 4. Mission / quest system (state machine)

This is the core logic. Five missions, each with a giver:

| Mission key | Giver | Requirement |
| --- | --- | --- |
| `FIRE` | Sha | 5 sticks + 3 stones |
| `FOOD` | Amma | 10 berries (Forest C1) |
| `SPEARS` | Tuk | 5 sticks + 5 stones → 5 spears (Tuk sharpens stones) |
| `SHELTER` | Ko | Wool from a mammoth — **blocked until `HUNT` complete** |
| `HUNT` | Korr | Defeat the saber-tooth, then the mammoth hunt (yields wool) |

**Per-mission states the engine must track:** not started → assigned → in progress → complete.

**Per-giver dialogue states** (full text in [Characters](https://app.notion.com/p/38d5aea68ecf80f0982de3e217ab660f) JSON, with stable string IDs):

1. `*_ASSIGN` — starts the challenge
2. `*_PROGRESS` — under way, items still missing
3. `*_COMPLETE` — confirms completion
4. `*_SUGGEST_<MISSION>` — after completion, points Larry to a still-open mission (one variant per remaining mission, so any order works)
5. `*_ALLDONE` — every mission finished

**Dependencies:**

- **Hard rule:** `SHELTER` is blocked until `HUNT` is complete (no mammoth = no wool). Ko keeps redirecting Larry to Korr until then.
- **Soft rule:** make `SPEARS` before `HUNT` — the saber-tooth is brutal bare-handed.
- **Otherwise flexible:** every NPC has SUGGEST lines for all remaining missions, so any play order is valid.
- `HUNT` is **two-part**: defeat saber-tooth → return to Korr → mammoth hunt → wool obtained → unblocks `SHELTER`.

**Sid clue logic:** 3-bubble intro on first meeting → clue keyed to most-recently-started mission → `SID_ALLDONE` once everything's done. The engine then **auto-transports** to the endgame (an optional `SID_FINAL_CLUE` flavour bubble may play first — no "walk back" instruction).

## 5. Endgame flow

- All 5 complete → Larry is **automatically transported** to the endgame **cave-fire scene** (no navigation or clue step needed).
- At the cave fire, Sid poses `END_QUESTION`: **nomad vs farmer**.
- **Nomad** (`END_NOMADIC`) → engine **restarts the game**.
- **Farmer** (`END_FARMING`) → engine **rolls credits, then shows "The End"**.
- **Resolved:** because the transition is an **automatic transport**, there's no "walk back" step and no geography contradiction. The `SID_FINAL_CLUE` "go back to where you began" instruction has been **removed**; the ID is repurposed as an optional flavour bubble that plays just before the auto-transport.

## 6. World / map

- Authoritative tile spec, exits, biomes and art direction live in [Map](https://app.notion.com/p/38d5aea68ecf804f8be1cc8ba1d1222c).
- **Art direction:** **16-bit** top-down, inspired by original *Zelda* (more detail than 8-bit); **no text labels, no grid lines**; movement implied visually (paths, passes, bridges, coastlines, cave mouths).
- **Palette:** a cohesive limited **16-bit palette** (recommend ~16–24 colours). *This relaxes the earlier "exactly 6 colours" 8-bit constraint.* **Resolved: target around 20 colours (16–24 range).**
- **Export:** each tile as its own **1920×1080** image; full master map **7680×4320** (4×1920 wide × 4×1080 tall); sixteen separate images **A1–D4**; plus a scaled 16:9 preview. Routes must visibly cross tile boundaries exactly where exits exist.

## 7. Characters & dialogue

- Full, coding-ready dialogue catalogue + **machine-readable JSON** (stable string IDs, `en-GB`, runtime tokens) lives in [Characters](https://app.notion.com/p/38d5aea68ecf80f0982de3e217ab660f).
- **Roster:** Larry (player), Sha, Amma, Tuk, Ko, Korr, Sid (+ background townsfolk in the Settlement).
- **Resolved naming:** **Tuk** (not Boron), **spears** (not spheres), **10 berries**, **Sid** poses the final question.

## 8. Art & asset requirements

All art is **16-bit, top-down** and will be **AI-generated**, so each asset below is specced to be prompt-ready. Base unit = **32×32 px** (scaled at runtime); larger creatures span multiple units. Suggested animation frame counts are guidance, not hard limits.

### Player — Larry (~32×32)

| Animation | Directions | Notes |
| --- | --- | --- |
| Idle | 4 (down/up/left/right) | 1–2 frames |
| Walk | 4 | 2–4 frame cycle |
| Attack — spear | 4 | thrust |
| Attack — punch | 4 | bare-handed |
| Hurt | flash / 4 dir | brief damage state |
| Collect / pickup | 1 | optional |

### NPCs (~32×32)

| Character | Animations | Notes |
| --- | --- | --- |
| Sha, Amma, Tuk, Ko, Korr | Idle (1–4 dir); optional talk gesture | **All five stay in the Settlement (C2) at all times** |
| Sid (sloth) | Idle + slow move | Reused at Lake, Mountains & Beach |
| Townsfolk (1–2 generic) | Idle + walk | Background wanderers in Settlement C2 |

### Enemies

| Enemy | Size | Animations |
| --- | --- | --- |
| Saber-tooth tiger | ~48×48 | Idle / prowl, attack, hurt, death |
| Mammoth | ~64–96 px | Idle / roam, attack, hurt, death |

### Items (world pickups + matching HUD icons, ~16–32 px)

Stick, stone, berry bush + loose berry, fish, spear, wool, campfire (lit), cave entrance.

### Environment / tilesets

Per-biome tilesets matching the 16-bit palette: Mountains, Forest, Lake, River, Settlement, Plains, Cave, Beach. (Full screen layouts and exits per [Map](https://app.notion.com/p/38d5aea68ecf804f8be1cc8ba1d1222c).)

### UI / HUD art

- **Hearts** with **quarter-heart granularity** (full / ¾ / ½ / ¼ / empty) — needed because hunger removes quarter-hearts.
- **Dialogue box** frame + name plate; supports multi-bubble sequences (Sid's 3-part intro).
- **Endgame choice prompt** (nomad / farmer).

## 9. UI / HUD

Keep it **minimal — hearts only**. No minimap, no quest log, no objective markers.

- **Hearts:** 5-heart gauge with **quarter-heart granularity** (full / ¾ / ½ / ¼ / empty); combat removes whole hearts (2 HP), hunger removes quarter-hearts.
- **Dialogue box:** NPC name + text; must support **multi-bubble sequences** (Sid's 3-part intro).
- **Endgame choice prompt:** nomad / farmer selection.
- Mission progress is conveyed **through dialogue** (remaining-count tokens), not an on-screen tracker.

## 10. Audio

- **In scope now — light SFX:** collect item, attack / hit, take damage, fire lit, eat / heal, dialogue blip, menu / confirm, mission complete.
- **Later:** music (overworld, combat, endgame themes) — out of scope for the demo.

## 11. Decisions log

- [x] Platform / engine / input / resolution — Web, Phaser 3, keyboard (gamepad later), 1920×1080 (§2)
- [x] Jumping — dropped (§3)
- [x] Controls — separate attack & interact keys (§3)
- [x] Hunger — ¼ heart / 5 min, stops after Challenge 2; fish +1 heart, cooked meal heals (§3)
- [x] Death — respawn at Settlement, progress kept (§3)
- [x] Inventory — sticks & stones separate, no cap (§3)
- [x] Combat — saber-tooth 50 HP, mammoth 100 HP, spear 10 HP/hit (permanent), punch 1 HP, enemies 2 HP/hit (§3)
- [x] Endgame — automatic transport, no "go back" clue needed (§5)
- [x] Sprite requirements — drafted; art to be AI-generated (§8)
- [x] UI / HUD — hearts only (§9)
- [x] Audio — light SFX now, music later (§10)
- [x] Visual style — **16-bit** (§1, §6)
- [x] **Palette size** — resolved: target **around 20 colours (16–24 range)** (§6)
