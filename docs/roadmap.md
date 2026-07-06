# Roadmap — Post-MVP (M10–M15)

M0–M9 (the playable vertical slice) are done. These milestones take it from
"feature-complete with placeholders" to "finished, shippable game." Each lists
**You** (art/content you generate) vs **Me** (engineering/integration) so the
art and code can progress in parallel.

Legend: ⬜ todo · 🟡 in progress · ✅ done

---

## M10 — Visual completion
Replace every placeholder visual with final art.

- 🟡 **Backgrounds (16 tiles).** ✅ All 16 generated, cover-fit to 1920×1080 (`scripts/process_bg.py`) and wired. **Left:** per-screen **collision zones** (deep water, trees, cliffs, rocks) — authored as rects via the in-game debug click-tool + playtesting (they show as red overlays in debug mode). Item spawns already placed by biome; a couple may need nudging once collisions land.
- 🟡 **Character animations.** Larry: idle/walk/punch/spear done (repacked from individual frames — no overlap, no shrink). All six NPC final sprites in (verbatim from `<name>_sprite.png`). **Mammoth + saber-tooth: animated** — idle/walk/attack packed from individual transparent frames (`scripts/process_mammoth.py`, `scripts/process_sabertooth.py`), driven by AI state (idle-wander when Larry's away → walk while chasing → attack on the telegraph/charge), flipping to face Larry. **Still to do:** NPC idle bob.
- ✅ **Fish sprite + movement.** Real fish icon in; fish bob and drift around the wade zone, facing their swim direction. (No dedicated 2–3 frame swim art — motion-based, which reads fine.)
- ✅ **HUD art.** Real heart icons (empty/¼/½/¾/full) processed + wired into the hearts HUD (scaled, quarter-heart granularity); real item icons (stick/stone/berry/fish) wired for world pickups. Icon processing lives in `scripts/process_assets.py`. *(Inventory still shows text counts; spear/wool icons not yet provided.)*
- ⬜ **Title screen art** (optional) — background image behind the menu instead of flat colour.
- ⬜ **Ambient villagers** (optional) — a couple of non-interactive townsfolk wandering C2 (the spec's "townsfolk nearby").

## M11 — Audio (music + system)
Full soundtrack and a music manager that switches by context.

- ✅ **Generate tracks (You).** 5 tracks delivered (`docs/art/reference/music/`, copied to `public/assets/music/`): intro, overworld, cave, boss-fight, credits.
- ✅ **Music manager (Me).** `src/audio/Music.ts` — loads tracks via the manifest, **crossfades** on context change (manual volume fades, decoupled from scenes). Context wired: intro cutscene→intro, Overworld→overworld, **A4 while the mammoth is present→boss**, Combat cave with saber→boss / empty→cave, Credits→credits, endgame cave-fire choice→silence. **Mute** toggle on the **M** key, persisted to localStorage (survives New Game). Autoplay handled via Phaser's lock/unlock (music starts on the first keypress).
  - *Notes / possible follow-ups:* boss music on A4 is **screen-based** (plays whenever the mammoth is alive on A4), not aggro-gated — simpler and avoids rapid crossfade toggling as you enter/leave aggro range. Loops are the raw song files (no seamless loop-point trim yet — can ffmpeg a clean loop later). No in-game volume slider (mute only) and no music on the Title menu by design.
- ✅ **SFX upgrade.** `src/audio/Sfx.ts` rewritten from single-blip placeholders into a small chiptune engine (enveloped tones with pitch sweeps/vibrato + filtered noise bursts): coin-flick collect, noise-smack hit, downward hurt, warm heal arpeggio, varied dialogue blip, two-note confirm, ascending mission-complete fanfare. Still fully synthesised (no files); the manifest + call sites remain ready if real files are ever preferred.

## M12 — Cutscene panels ✅
Real art for the intro + endgame slideshows.

- ✅ **Generate panels (You).** All 17 delivered (intro 6, endgame setup 3, nomadic 2, farming 4, + credits backdrop & "The End"). Prompts: `docs/art/cutscene-prompts.md`.
- ✅ **Wire panels (Me).** `CutsceneScene` cover-fits each still (1920×1080) under the caption box; credits backdrop + "The End" wired into `CreditsScene`. Credits music now starts at the cave-fire choice and carries through.

## M13 — Credits ✅
- ✅ **Content (You).** Provided in `docs/credits.md`.
- ✅ **Wire (Me).** Transcribed into `CUTSCENES.credits` (Design / Story / Art / Code / Music & Sound / Special Thanks) — scrolls over the farm backdrop → "The End".

## M14 — QA / feature-complete pass
Verify the whole game end-to-end and fix what's broken.

- ⬜ Full playthrough checklist: each of the 5 missions (assign→progress→complete→lesson→suggest), Sid clues (most-recent-mission), combat (saber cave + mammoth, death/respawn, enemy reset), survival (hunger stop after Food, fish heal, wade), endgame **both** paths (nomad restart + farmer→credits→The End), save/load + Continue/New Game.
- ⬜ World continuity: all 16 screens, every exit both ways, collisions, item respawn, audio transitions.
- ⬜ Edge cases: out-of-order missions (SHELTER needs HUNT; mammoth before saber), low-storage save, window resize/fullscreen.
- ⬜ Performance check at 1920×1080.

## M15 — Release prep (strip debug)
- ✅ **Unified debug mode.** One master switch `debug.overlays` (default `import.meta.env.DEV`; toggle in-game with backtick `` ` ``) gates the tile/exits watermark, mission-status line, controls hint, the shortcuts menu, and attack/enemy hitboxes together. The debug action keys only fire while it's on.
- ✅ **Prod HUD.** In a production build `debug.enabled` is false → `installDebug` no-ops (no keys/menu) and `debug.overlays` starts off → the HUD is hearts + item icons only, shifted to the top. So prod already ships clean.
- ⬜ Final production build (`npm run build`); optional deploy (static host).

## M16 — Controller support ✅
Gamepad support via the browser Gamepad API. `InputManager` reads
`navigator.getGamepads()` directly (global, so it works in every scene incl. the
combat scene, and survives hot-plug — this also fixed the "controller dies in the
cave" bug).

- ✅ **Movement:** left joystick (deadzone) **and** D-pad drive the same 8-direction movement as the arrows.
- ✅ **Buttons:** A → interact, B → attack, with edge-triggered `justPressed`.
- ✅ **Menus/dialogue/cutscenes:** every interactive scene (Title, Cutscene, Dialogue, Combat, Credits, Overworld) goes through `InputManager`, so the whole game is playable pad-only. Control hints show only the active device's buttons.
- ✅ **Out of scope (as intended):** debug keys stay keyboard-only.

---

## Audio: what to generate the soundtrack with
**Recommended: [Suno](https://suno.ai)** — easiest path to full, mood-specific tracks; on a paid plan the output is **licensed for commercial use** (important if this is ever shared/sold). Prompt each track in **SNES / 16-bit JRPG style** (think *A Link to the Past*, *Chrono Trigger*, *Secret of Mana*).

Alternatives:
- **Udio** — comparable quality to Suno.
- **ElevenLabs Music** — very clean commercial licensing.
- **Stable Audio** — good for instrumental loops, clear license.
- **Meta MusicGen / AudioCraft** — free & open-source, run locally; lower fidelity but fine for loops and fully licensable.

**Looping:** Suno/Udio produce *songs*, not seamless loops. Workflow: generate ~1–2 min per track, then I'll find a clean loop point and crossfade/trim it (ffmpeg/Python) so it loops in-engine. Keep the **intro** and **credits** as one-shots (they don't need to loop).

**Licensing:** whatever tool, use a tier that grants commercial rights so the finished game is safe to distribute.

---

## Suggested order
1. **M10 backgrounds** (you're generating tiles now — I wire as they arrive).
2. **M11 music manager** (I can build it against placeholder tracks while you generate the real ones) + **M10 animations** + **M16 controller support** (both pure engineering, no assets needed — I can do these in parallel any time).
3. **M12 cutscenes** + **M13 credits** (content-driven, quick to wire).
4. **M14 QA**, then **M15 release prep** last.

Art generation (tiles, cutscenes, music) is **yours to produce**; everything else is integration I can do as the assets land. I cannot generate images/audio myself — I process and wire what you generate.
