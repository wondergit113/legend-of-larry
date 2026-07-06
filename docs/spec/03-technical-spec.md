# 🛠️ Technical Spec

> **Engineering companion to the [Design](https://app.notion.com/p/38d5aea68ecf803f822ed4dd1235e879) page.** Design = *what the game is*; this page = *how it's built*. For overlaps, the Design page is the source of truth for game design and this page is the source of truth for engine/implementation. Written for the coding agent to start from.

## 1. Display & render scale

- Engine: **Phaser 3**, `pixelArt: true`, `roundPixels: true`.
- **Internal (design) resolution: 480 × 270** (16:9). Integer-scales ×4 → 1920×1080 and ×8 → 3840×2160 for crisp fullscreen.
- **Scaling:** `Scale.FIT` + `autoCenter` so it fills the browser fullscreen at 16:9, with letterbox bars on off-ratio displays. Support a fullscreen toggle.
- **Backgrounds:** each screen's AI art is authored at **1920×1080** (= 4× design res) and displayed scaled to the canvas — full 1080p crispness while game logic runs at 480×270.
- **Sprites:** authored in **design-resolution pixels**. Larry ≈ **24×32** design px (≈1/15 of screen width → Zelda-like proportions); enemies larger (saber-tooth ≈48 wide, mammoth ≈96 wide).
- *These supersede the earlier "32×32 / 1920×1080" sprite wording on Design §8 — read those sizes as design-res pixels.*

## 2. Movement & facing

- **8-directional movement, 4-directional facing.** Larry moves in 8 directions (diagonals allowed); the sprite faces the nearest cardinal (down/up/left/right).
- Move speed ≈ **90 px/s** in design res (~5s to cross a screen); tunable.
- **No acceleration/inertia** — instant start/stop for responsive, kid-friendly control (matches *A Link to the Past*).
- No jumping.

## 3. Collision model

- Backgrounds are full painted scenes, so collision is a **per-screen collision layer** (a walkable mask / rectangles authored alongside each screen) — not a rigid global tilemap. A ~16px logical grid is fine for authoring.
- Larry's collision body is a small **"feet" AABB** (≈16×10 design px at his base) for correct top-down overlap/depth.
- **Solids:** cliffs, rocks, dense trees, cave walls, deep water, NPCs, and active enemies block movement.
- **Water / wade zones:** designated shallow-water regions Larry can enter (movement slowed ~50%) to reach fish; deep water is solid.
- **Screen-edge blocking:** edges without an allowed exit (per [Map](https://app.notion.com/p/38d5aea68ecf804f8be1cc8ba1d1222c)) are solid invisible walls, reinforced by barrier art.

## 4. Interaction & pickups

- **Interact key:** acts on whatever Larry faces within ~16px — NPC dialogue, fire pit, etc.
- **Item pickup:** **auto-collect on overlap** (walk into a stick/stone/berry to grab it) — simplest for young players.
- **Fish:** not auto — Larry must **attack** (punch or spear) a fish while in a wade zone to catch it; a caught fish restores 1 heart.
- **Attack key:** spawns an attack hitbox in the facing direction. Spear = longer reach + 10 HP; punch = short reach + 1 HP. Brief attack cooldown (~0.3s).

## 5. Screen transitions & camera (A Link to the Past–style)

- One screen = one **fixed camera room**; no free-scroll within a screen.
- On reaching an edge with an allowed exit: **brief pause (~0.15s), then a slide/swipe** of the outgoing and incoming screens in the direction of travel (~0.4–0.5s), with Larry walking to the opposite edge of the new room. Input is locked during the swipe.
- Blocked edges: Larry simply can't cross (solid boundary).
- Model the overall camera/feel on **The Legend of Zelda: A Link to the Past** room-to-room transitions.

## 6. Combat staging & enemy AI

**Confirmed split:**

- **Saber-tooth — dedicated cave encounter (A1).** Entering the A1 cave loads a contained single-screen **CombatScene** arena. **50 HP.** AI: paces, telegraphs, then lunges; contact/lunge deals 2 HP. Defeat → return to overworld; HUNT part 1 done.
- **Mammoth — in-world (Plains A4).** Fought in the open overworld screen (no separate scene). **100 HP**, roams; charge attack deals 2 HP. Defeat → yields wool, completes HUNT, unblocks SHELTER.
- **Shared rules:** spear 10 HP/hit (5 hits saber-tooth, 10 hits mammoth), punch 1 HP/hit; enemies hit Larry for 2 HP (1 heart). Larry gets **~1s invulnerability + flash** after being hit; knockback on both sides. Aggro radius triggers chase; enemies reset to full HP if Larry leaves or dies and returns.

## 7. Item economy & respawn

- Items **respawn each time a screen is (re)loaded**, and only a **partial quantity** is present per visit — so Larry must **leave and re-enter** a screen to gather the full amount.
- Per-visit spawn counts (tunable): sticks (B3) ≈ **4**, stones (D3) ≈ **4**, berries (C1) ≈ **4**, fish ≈ **1–3** per water screen.
- **Spawn positions are randomised** within the walkable area of each item's screen on every (re)load — no fixed coordinates needed.
- Totals required: **10 sticks** + **8 stones** (Fire + Spears combined) and **10 berries** (Food). Tune per-visit counts so completion is a few trips, not a grind.

## 8. Save & persistence

- Use **browser `localStorage`** (single JSON blob). The game is designed as one continuous session, but localStorage lets a player resume on revisit.
- **Saved state:** per-mission status (not-started / assigned / in-progress / complete), inventory counts (sticks, stones, berries, spears, wool), hearts (quarter-heart precision), hunger-disabled flag (Challenge 2 done), spear-crafted flag, current screen id + Larry's position.
- **Autosave** on mission-state changes and screen transitions.
- **Respawn (0 hearts):** reload last state at the Settlement, progress kept.
- **Nomadic restart:** clear the save and start a fresh run from the intro.

## 9. Scene flow architecture (Phaser scenes)

- **BootScene** → config + scale setup.
- **PreloadScene** → load all assets via the asset manifest.
- **IntroCutsceneScene** → portal fall-in (see §10).
- **OverworldScene** → the 16 rooms: movement, collision, transitions, pickups, NPC dialogue triggers, and the in-world mammoth fight.
- **CombatScene** → contained saber-tooth cave arena.
- **DialogueOverlay** (UI layer) → renders dialogue boxes/bubbles from the Characters JSON.
- **UIScene** (parallel overlay) → hearts HUD.
- **CutsceneScene** → reusable, data-driven cutscene player.
- **EndgameScene** → auto-transport cave-fire + nomad/farmer choice.
- **CreditsScene** → rolls the Credits page content, then "The End".
- Nomadic restart loops back to Boot/Intro.

## 10. Cutscenes to create

Each is a sequence of **still-image 1920×1080 panels with a caption box** (not animation) — full scripts and panel prompts live on the [Cut scenes](https://app.notion.com/p/38d5aea68ecf801694b1d2589a6da51b) page:

1. **Intro — Portal Fall.** Larry tumbles through a portal and lands near the Settlement (C2); establishes the Stone Age premise.
2. **Endgame — Cave Fire & Choice.** Auto-transport to the seaside cave fire; Sid poses nomad-vs-farmer (`END_QUESTION`).
3. **Ending A — Nomadic.** Short beat (`END_NOMADIC`) → restart the game.
4. **Ending B — Farming.** Short beat (`END_FARMING`) → roll credits → "The End".

- *In-world "completion" beats* (fire lighting, shelter raising) are short in-engine animations, not full cutscenes.

## 11. Data formats (schemas for the coding agent to encode)

The coding agent can generate these encodes; the schemas below define the **target shape** so they stay consistent.

### Map / screens JSON (derive from [Map](https://app.notion.com/p/38d5aea68ecf804f8be1cc8ba1d1222c))

```json
{
  "screens": [
    {
      "id": "A1",
      "biome": "mountains",
      "exits": ["E"],
      "blocked": ["N", "S", "W"],
      "background": "bg_A1.png",
      "collision": "col_A1.json",
      "spawns": [
        { "type": "enemyTrigger", "ref": "saberToothCave" }
      ]
    }
  ]
}
```

### Quest / mission JSON (mirrors Design §4 + the Characters JSON)

```json
{
  "missions": {
    "FIRE":    { "giver": "Sha",  "requires": { "sticks": 5, "stones": 3 } },
    "FOOD":    { "giver": "Amma",   "requires": { "berries": 10 } },
    "SPEARS":  { "giver": "Tuk",  "requires": { "sticks": 5, "stones": 5 }, "grants": "spear" },
    "SHELTER": { "giver": "Ko", "requires": { "wool": 1 }, "blockedBy": "HUNT" },
    "HUNT":    { "giver": "Korr",   "steps": ["saberTooth", "mammoth"], "grants": "wool" }
  }
}
```

- **Dialogue JSON:** already authored in [Characters](https://app.notion.com/p/38d5aea68ecf80f0982de3e217ab660f) — use it as the source of truth (string IDs, `en-GB`, tokens).
- **Asset manifest:** **AI-generated**; expected shape = a list of `{ id, type, path, frameWidth, frameHeight, frames }` so sprites/atlases load consistently.

## 12. Out of scope (demo)

- Difficulty settings — single fixed difficulty.
- Background music — SFX only for now.
- Multiple save slots / accounts.

## 13. Process recommendations

**Build as vertical slices** so every step is independently verifiable:

- **M0 — Scaffold:** Phaser project, fullscreen 16:9 at 480×270, one static background room.
- **M1 — Movement & collision:** 8-dir movement, feet collision, one screen's walkable mask.
- **M2 — Transitions:** ALttP-style swipe between two adjacent rooms using the Map exits.
- **M3 — Items & HUD:** auto-pickup, inventory counts, hearts HUD (quarter-heart).
- **M4 — Dialogue + first mission:** dialogue system from the Characters JSON; Fire mission end-to-end (assign → progress → collect → complete).
- **M5 — Remaining missions + Sid:** all five givers, SUGGEST logic, Sid clue-by-most-recent-mission.
- **M6 — Combat:** saber-tooth cave scene, then in-world mammoth; hunt → wool → shelter unlock.
- **M7 — Survival:** hunger timer (stops after Food), fish/meal healing, respawn.
- **M8 — Endgame:** intro + endgame cutscenes, the choice, credits, nomadic restart.
- **M9 — Polish:** SFX, transition feel, save/load hardening.

**Acceptance-criteria pattern (per mission):** *"Done when Larry can receive the mission from the giver, sees correct PROGRESS counts, can collect the items (with respawn across visits), returns for COMPLETE, and the giver then shows the correct SUGGEST / ALLDONE lines."* Apply the same *talk → do → return → state advances* check to each.

**Sources of truth:** [Design](https://app.notion.com/p/38d5aea68ecf803f822ed4dd1235e879) = game design · this page = engineering · [Map](https://app.notion.com/p/38d5aea68ecf804f8be1cc8ba1d1222c) = world layout · [Characters](https://app.notion.com/p/38d5aea68ecf80f0982de3e217ab660f) = dialogue.
