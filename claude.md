# The Legend of Larry: Back to the Stone Age — Build Guide (CLAUDE.md)

## What we're building
A **16-bit, top-down, Zelda-style** (screen-by-screen) **educational web game**
about Stone Age survival. Larry falls through a portal into the Stone Age and
must complete five survival challenges for a nomadic tribe, then choose between
a nomadic or farming future.

## Source of truth — read Notion first
The full, canonical spec lives in Notion (connected via the Notion MCP). At the
start of a session, fetch and read these pages **in this order** before writing
code. Treat them as authoritative; this file is only a quick reference.

1. **Start Here — Build Handoff** — https://app.notion.com/p/11572bed143b44c3a36b202516960ca4
2. **Design** — https://app.notion.com/p/38d5aea68ecf803f822ed4dd1235e879
3. **Technical Spec** — https://app.notion.com/p/79bfa213dde147ea8332a78568540778
4. **Map** — https://app.notion.com/p/38d5aea68ecf804f8be1cc8ba1d1222c
5. **Characters** — https://app.notion.com/p/38d5aea68ecf80f0982de3e217ab660f
6. **Cut scenes** — https://app.notion.com/p/38d5aea68ecf801694b1d2589a6da51b
7. **Credits** — https://app.notion.com/p/049155b9ed9c4a13bb660b064d0b7746

Page roles:
- **Start Here** — entry point, scope, build plan.
- **Design** — game-design source of truth.
- **Technical Spec** — engineering source of truth (render, movement, collision,
  transitions, scenes, data schemas, milestones M0–M9).
- **Map** — the 4×4 overworld.
- **Characters** — NPC roster, character/enemy art + hex palettes, and the
  machine-readable dialogue JSON.
- **Cut scenes** — intro + endgame still-image panels.
- **Credits** — placeholder.

If anything here conflicts with Notion, Notion wins — flag the conflict to me.

## Tech stack (non-negotiable)
- Web browser, **Phaser 3**, **TypeScript**, Vite for dev/build.
- Internal resolution **480×270**, integer-scaled to fullscreen 16:9
  (×4 = 1080p), `pixelArt: true`, `Scale.FIT`.
- Input: keyboard now (arrows = move, Z = interact, X = attack) — build an
  input-mapping layer so gamepad can be added later.
- Saves via browser **localStorage**.

## Architecture rules
- **Data-driven:** screens, exits, missions, items, and dialogue come from data
  files (use the Characters JSON for dialogue), not hard-coded strings.
- **Asset manifest:** load all art/audio through a manifest so placeholder art
  can be swapped for final assets later.
- **Scene list:** Boot, Preload, IntroCutscene, Overworld, Combat,
  DialogueOverlay, UIScene, Cutscene, Endgame, Credits.
- Keep systems modular: movement, collision, inventory, missions (state
  machine), combat, hunger, dialogue, save/load.

## Gameplay constraints
- World = **4×4 grid of 16 single-screen rooms**, fixed camera per room,
  A-Link-to-the-Past-style swipe transitions; blocked edges are solid.
- **5 missions:** FIRE/Sha, FOOD/Amma, SPEARS/Tuk, SHELTER/Ko, HUNT/Korr.
  SHELTER is locked until HUNT is complete; otherwise any order is valid.
- **NPCs:** all five givers stay in the Settlement (C2) at all times. Only
  **Sid** (sloth) roams — Lake A2, Mountains B1, Beach D4 — giving a clue for
  the most-recently-started mission.
- **Items:** sticks B3, stones D3, berries C1, fish in water screens. Spawn at
  **randomised positions** within each item's screen, **partial quantity per
  visit**, and **respawn on re-entry** (player leaves and returns to gather
  totals: 10 sticks, 8 stones, 10 berries).
- **Combat:** Larry = 5 hearts = 10 HP. Punch = 1 HP/hit; crafted spear =
  10 HP/hit (permanent). Enemies hit for 2 HP. Saber-tooth = 50 HP in a
  dedicated cave scene (A1); mammoth = 100 HP fought in-world (A4).
- **Survival:** hunger drains ¼ heart / 5 min and **stops after the Food
  challenge**; fish +1 heart; cooked meal heals; 0 hearts = respawn at C2 with
  progress kept and full health.
- **Endgame:** on completing all 5, **auto-transport** to a dedicated cave-fire
  scene (NOT on the grid). Sid asks nomad vs farmer: nomad restarts the game,
  farmer rolls credits then "The End".
- **UI:** hearts only, quarter-heart granularity. No minimap/quest log.
  Dialogue box supports multi-bubble sequences. Language **en-GB**. Larry never
  speaks.

## Art & audio
- 16-bit, AI-generated, **~20-colour palette (16–24 range)**.
- Character and enemy sprites/palettes already exist on the Characters page.
  Still to generate: 16 screen backgrounds (A1–D4), per-biome tilesets,
  item/HUD icons (incl. quarter-heart states), cutscene panels.
- Audio now = light SFX (collect, hit, take damage, fire lit, eat/heal,
  dialogue blip, menu/confirm, mission complete). Music is out of scope.
- Use coloured-box placeholders where final art isn't ready.

## Build plan
Follow the **M0–M9 vertical-slice milestones** in the Technical Spec:
scaffold → movement → transitions → items/HUD → dialogue + first mission →
all missions + Sid → combat → survival → endgame → polish.
Build one milestone at a time and pause for review at each.

## How to work
- Confirm understanding and flag ambiguities/conflicts **before** coding.
- Propose project structure + data schemas before scaffolding.
- Small, reviewable increments. Stop at milestone boundaries for sign-off.
- Prefer placeholder art + manifest loading over blocking on final assets.

## First task (do this, then stop)
1. Fetch and read the spec pages listed above; summarise your understanding and
   flag any conflicts.
2. Propose the project structure (folders, scenes, key modules, build tooling)
   and the data schemas for screens, missions, and items.
3. Scaffold: Phaser 3 + TypeScript + Vite, the 480×270 scale config, one test
   screen, and 4-directional player movement with feet-AABB collision.
**Stop after step 3 and show me the running scaffold** before continuing.