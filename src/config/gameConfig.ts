import type { Biome } from '../types';

/**
 * Tunable game constants. Anything a designer might want to adjust lives here
 * rather than being scattered through systems. Values flagged "ASSUMPTION" are
 * placeholders until confirmed against the Notion Technical Spec.
 */
/**
 * Internal coordinate space is 1920×1080 ("sharper pixel-art"): authored ×4 of
 * the original 480×270 design grid so it maps ~1:1 on a 1080p display (fine
 * pixels), still pixelArt. All layout constants/data/fonts below are in this
 * 1920×1080 space.
 */
export const GAME = {
  /** Internal render resolution; integer-scaled to fill the window (1:1 = 1080p). */
  WIDTH: 1920,
  HEIGHT: 1080,
  BACKGROUND: '#1a1410',
} as const;

export const PLAYER = {
  /** Walk speed in px/sec (~5s to cross a screen). Tech Spec §2. */
  SPEED: 360,
  /** On-screen height of Larry's *body* (head-top to feet), in px. */
  HEIGHT: 150,
  /**
   * Larry sprite sheets (idle/walk/punch/spear) are all authored on a uniform
   * FRAME_W×FRAME_H cell with the body normalised to BODY_PX tall and feet at the
   * bottom-centre. So one fixed scale (HEIGHT/BODY_PX) and one feet-AABB serve
   * every animation, and flipX mirrors cleanly around the feet.
   * Keep BODY_PX / FRAME_* in sync with scripts/process_larry.py.
   */
  BODY_PX: 683,
  FRAME_W: 1052,
  FRAME_H: 787,
  /** Frames per sheet. */
  WALK_FRAMES: 3,
  PUNCH_FRAMES: 2,
  SPEAR_FRAMES: 2,
  /** Fallback placeholder box size (used only if the real sprite fails to load). */
  SPRITE_W: 96,
  SPRITE_H: 128,
  /** Feet collision box (world px) at the base of the sprite. */
  FEET_WORLD_W: 56,
  FEET_WORLD_H: 30,
  /**
   * Feet collision box (the AABB used against solids) — a small box at the
   * bottom-centre of the sprite so the player's "feet" collide, not the head.
   * Tech Spec §3 (≈16×10 design px, ×4).
   */
  FEET_W: 64,
  FEET_H: 40,
  /** Hearts / HP model. */
  MAX_HP: 10, // 5 hearts × 2 HP
} as const;

export const WORLD = {
  /** The 4×4 overworld grid dimensions. */
  COLS: 4,
  ROWS: 4,
} as const;

/**
 * Optional visual-polish toggles. Flip either off to disable that effect
 * everywhere it's used (currently the Settlement/roaming NPCs).
 */
export const FEATURES = {
  /** Gentle "breathing" idle bob on NPC sprites (feet stay planted). */
  npcIdleBob: true,
  /** Soft drop shadow under NPC sprites for depth. */
  npcDropShadow: true,
  /**
   * TEMPORARY (live-demo only — remove after the demo): pressing O (keyboard) or
   * the X button (controller) in the Overworld instantly completes all five
   * missions and rolls the endgame. Set to false (or delete this flag + the
   * `demoComplete` input action and its Overworld handler) to disable.
   */
  demoCompleteAllKey: true,
} as const;

export const SURVIVAL = {
  /** Hunger drains ¼ heart (0.5 HP) per 5 minutes, until FOOD is complete. */
  HUNGER_INTERVAL_MS: 5 * 60 * 1000,
  HUNGER_DRAIN_HP: 0.5,
  /** A caught fish restores 1 heart (Design §3). */
  FISH_HEAL_HP: 2,
  /** Movement multiplier while wading in shallow water (Tech Spec §3, ~50%). */
  WADE_SPEED_SCALE: 0.5,
} as const;

export const COMBAT = {
  /** Damage per hit. Tech Spec §6: punch 1 HP, crafted spear 10 HP. */
  PUNCH_DMG: 1,
  SPEAR_DMG: 10,
  /** Attack reach in front of Larry (px); spear is longer. */
  PUNCH_REACH: 64,
  SPEAR_REACH: 112,
  /** Attack cooldown (~0.3s) and post-hit invulnerability (~1s). Tech Spec §6. */
  ATTACK_COOLDOWN_MS: 300,
  INVULN_MS: 1000,
  /** Knockback impulse (px/s) on Larry and on enemies when struck. */
  PLAYER_KNOCKBACK: 800,
  ENEMY_KNOCKBACK: 760,
} as const;

export const TRANSITION = {
  /** Brief pause before the swipe begins (ALttP feel). Tech Spec §5 (~0.15s). */
  PAUSE_MS: 150,
  /** Swipe duration. Tech Spec §5 (~0.4–0.5s). */
  SLIDE_MS: 450,
  /** How far inside the new room Larry's centre lands when he walks in. */
  ENTRY_INSET: 112,
} as const;

/**
 * Placeholder room tints until real backgrounds land — one colour per biome so
 * adjacent rooms read distinctly during transitions. The ground placeholder is
 * white so these tints show true.
 */
export const BIOME_TINT: Record<Biome, number> = {
  settlement: 0x7a6a45,
  lake: 0x2f5a8a,
  river: 0x2f7a7a,
  mountains: 0x6a6a78,
  beach: 0xc2b27a,
  forest: 0x35552f,
  plains: 0x7a8a45,
  cave: 0x2a2832,
} as const;
