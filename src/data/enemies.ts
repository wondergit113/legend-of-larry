import { ENEMY_ANIM } from '../config/assetManifest';

export type EnemyId = 'saberTooth' | 'mammoth';

/** Animation keys an enemy plays per AI state (absent = a static single sprite). */
export interface EnemyAnim {
  idle: string;
  walk: string;
  attack: string;
}

export interface EnemyDef {
  id: EnemyId;
  hp: number;
  /** Chase speed (px/s) and the faster lunge/charge speed. */
  speed: number;
  chargeSpeed: number;
  /** HP dealt to Larry on contact (1 heart). */
  contactDamage: number;
  /** Distance at which the enemy notices and chases Larry. */
  aggro: number;
  /** On-screen sprite height (px); the real sprite is scaled to this. */
  spriteH: number;
  /** Fallback placeholder box size (used only if the real sprite fails to load). */
  w: number;
  h: number;
  texture: string;
  /** If set, the enemy is animated (idle/walk/attack) instead of a static sprite;
   * its art faces right natively, so it flips to face Larry. */
  anim?: EnemyAnim;
  /** Collision-body width as a fraction of the frame width (default 0.72). Lower
   * it for animated frames whose cell has wide transparent padding (e.g. a lunge
   * reach) so the hitbox tracks the body, not the empty space. */
  bodyWFrac?: number;
  /** Body width fraction *while lunging* (default = bodyWFrac). Widen it so the
   * outstretched pounce actually connects, then it shrinks back after the lunge. */
  strikeBodyWFrac?: number;
  /** Collision-body height as a fraction of the frame height (default 0.55). */
  bodyHFrac?: number;
  /** Body top offset as a fraction of the frame height (default 0.4). Lower it to
   * push the box up over a tall creature's head/back so Larry can't stand on it. */
  bodyOffsetYFrac?: number;
  /**
   * Strike choreography (all optional; defaults reproduce the original charge):
   *   wind-up (hold the coil frame) → lunge (the pounce frame, moving forward)
   *   → recover (hold the coil frame) → back to chasing.
   */
  strikeWindupMs?: number; // hold the coil/wind-up frame (default 300)
  strikeLungeMs?: number; // lunge forward on the pounce frame (default 450)
  strikeRecoverMs?: number; // hold the coil frame again after the lunge (default 0)
  strikeLungePx?: number; // total forward distance of the lunge (default chargeSpeed×lungeMs)
}

/**
 * Enemy stats from Tech Spec §6: saber-tooth 50 HP (cave arena), mammoth 100 HP
 * (in-world). Both deal 2 HP on contact. Spear kills in 5 / 10 hits, punch in
 * 50 / 100 — i.e. you really want the spear first.
 */
export const ENEMIES: Record<EnemyId, EnemyDef> = {
  saberTooth: {
    id: 'saberTooth',
    hp: 50,
    speed: 240,
    chargeSpeed: 680,
    contactDamage: 2,
    aggro: 880,
    spriteH: 170,
    w: 192,
    h: 112,
    texture: 'sabertooth-anim',
    anim: {
      idle: ENEMY_ANIM.SABER_IDLE,
      walk: ENEMY_ANIM.SABER_WALK,
      attack: ENEMY_ANIM.SABER_ATTACK,
    },
    // The lunge frame makes the cell wide; keep the hitbox on the cat's body,
    // but widen it during the pounce so the outstretched lunge lands a hit.
    bodyWFrac: 0.33,
    strikeBodyWFrac: 0.99,
    // Strike: hold the coil ~0.5s, pounce forward a short hop, settle, then chase.
    strikeWindupMs: 500,
    strikeLungeMs: 180,
    strikeRecoverMs: 160,
    strikeLungePx: 90,
  },
  mammoth: {
    id: 'mammoth',
    hp: 100,
    speed: 136,
    chargeSpeed: 480,
    contactDamage: 2,
    aggro: 800,
    spriteH: 300,
    w: 384,
    h: 256,
    texture: 'mammoth-anim',
    anim: {
      idle: ENEMY_ANIM.MAMMOTH_IDLE,
      walk: ENEMY_ANIM.MAMMOTH_WALK,
      attack: ENEMY_ANIM.MAMMOTH_ATTACK,
    },
    // Resting hitbox covers the body; the trunk/tusks swing forward on the charge,
    // so widen the box during the lunge so the attack actually connects.
    bodyWFrac: 0.6,
    strikeBodyWFrac: 0.98,
    // Taller box pushed up over the head/back so Larry can't walk onto the mammoth.
    bodyHFrac: 0.9,
    bodyOffsetYFrac: 0.05,
  },
};
