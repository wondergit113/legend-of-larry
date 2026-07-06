# 🚀 Start Here — Build Handoff

> 🚀 **Start here.** This is the entry point for the coding agent building *The Legend of Larry: Back to the Stone Age*. It gives you the stack, the read-order of the spec pages, the scope, and the build plan. Read this first, then the linked pages in order.

## What we're building

A **16-bit, top-down adventure** (Zelda-style, screen-by-screen) for the **web**, built in **Phaser 3**. Larry falls through a portal into the Stone Age and must complete **five survival challenges** for a nomadic tribe, then make a final **nomad-vs-farmer** choice. It's an **educational** game about Stone Age survival.

## Tech stack at a glance

- **Platform:** web browser · **Engine:** Phaser 3
- **Internal resolution:** 480×270, integer-scaled to fullscreen 16:9 (×4 = 1080p); `pixelArt: true`
- **Input:** keyboard now (arrows = move, Z = interact, X = attack); architected for gamepad later
- **Save:** browser `localStorage`
- Full details in [Technical Spec](https://app.notion.com/p/79bfa213dde147ea8332a78568540778).

## Read these in order

1. [Design](https://app.notion.com/p/38d5aea68ecf803f822ed4dd1235e879) — **game-design source of truth** (mechanics, missions, combat, health, scope)
2. [Technical Spec](https://app.notion.com/p/79bfa213dde147ea8332a78568540778) — **engineering source of truth** (render, movement, collision, transitions, scenes, data schemas, milestones)
3. [Map](https://app.notion.com/p/38d5aea68ecf804f8be1cc8ba1d1222c) — the 4×4 overworld: biomes, exits, per-screen features
4. [Characters](https://app.notion.com/p/38d5aea68ecf80f0982de3e217ab660f) — NPC roster, **character & enemy art / sprite sheets**, and the **machine-readable dialogue JSON**
5. [Cut scenes](https://app.notion.com/p/38d5aea68ecf801694b1d2589a6da51b) — intro + endgame still-image panels with captions
6. [Credits](https://app.notion.com/p/049155b9ed9c4a13bb660b064d0b7746) — placeholder (farming-ending credits)

## Key facts to load up front

- **World:** 4×4 grid = 16 screens; one fixed-camera room each; *A Link to the Past*–style swipe transitions; blocked edges are solid.
- **NPCs:** all five givers — **Sha, Amma, Tuk, Ko, Korr — stay in the Settlement (C2) at all times.** Only **Sid** appears elsewhere (Lake A2, Mountains B1, Beach D4).
- **Items:** sticks **B3**, stones **D3**, berries **C1**, fish in water screens. They spawn at **randomised positions within each item's screen**, in **partial quantity per visit**, and **respawn on re-entry** — so Larry leaves and returns to gather the totals (10 sticks, 8 stones, 10 berries).
- **Combat:** saber-tooth **50 HP** in a **dedicated cave scene (A1)**; mammoth **100 HP** fought **in-world (A4)**. Spear = 10 HP/hit, punch = 1 HP/hit; enemies hit for 2 HP. Larry = 5 hearts = 10 HP.
- **Survival:** hunger drains ¼ heart / 5 min and **stops after the Food challenge**; fish +1 heart; cooked meal heals; at 0 hearts Larry respawns at C2 (progress kept, full health).
- **Endgame:** auto-transport to a **dedicated cave-fire scene** (not on the grid) → Sid's nomad/farmer choice → nomad restarts, farmer rolls credits → "The End".

## Demo = done when…

- All **5 challenges** are completable end-to-end (assign → progress → collect/fight → complete → lesson → suggest), in any valid order, with the SHELTER-after-HUNT rule enforced.
- **Combat**, **hunger / healing**, **respawn**, and **inventory** all work.
- **Sid** gives the right clue for the most-recently-started mission; intro + endgame **cutscenes** play; both **endings** work.
- **SFX** in place (Design §10); save/load via `localStorage`.
- Meets the per-mission acceptance pattern in [Technical Spec](https://app.notion.com/p/79bfa213dde147ea8332a78568540778) §13.

## Build plan

Follow the **M0–M9 vertical-slice milestones** in [Technical Spec](https://app.notion.com/p/79bfa213dde147ea8332a78568540778) §13 — scaffold → movement → transitions → items/HUD → dialogue + first mission → all missions + Sid → combat → survival → endgame → polish.

## Asset status

- ✅ **Character & enemy designs** (Larry, Sha, Amma, Tuk, Ko, Korr, Sid, saber-tooth, mammoth) — sprite directions, **images, and hex palettes** are on the [Characters](https://app.notion.com/p/38d5aea68ecf80f0982de3e217ab660f) page.
- ⬜ **Still to generate (AI):** the 16 screen backgrounds (A1–D4), per-biome tilesets, item + HUD icons (incl. quarter-heart states), and the cutscene still-panels.
- All art is **16-bit**; the asset manifest is **AI-generated** (shape in Technical Spec §11).

## Open decisions

- [x] **Palette size resolved:** target **around 20 colours (16–24 range)** for the 16-bit art (Design §6).

---

**Sources of truth:** [Design](https://app.notion.com/p/38d5aea68ecf803f822ed4dd1235e879) = game design · [Technical Spec](https://app.notion.com/p/79bfa213dde147ea8332a78568540778) = engineering · [Map](https://app.notion.com/p/38d5aea68ecf804f8be1cc8ba1d1222c) = world layout · [Characters](https://app.notion.com/p/38d5aea68ecf80f0982de3e217ab660f) = dialogue & character art · [Cut scenes](https://app.notion.com/p/38d5aea68ecf801694b1d2589a6da51b) = intro/endgame panels.
