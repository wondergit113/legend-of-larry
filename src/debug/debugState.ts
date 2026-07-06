import Phaser from 'phaser';

/**
 * Runtime debug toggles, active only in the Vite dev build (never in a
 * production bundle). Read by the hunger timer and player movement; flipped by
 * the DebugSystem key handlers.
 */
export const debug = {
  enabled: import.meta.env.DEV,
  fastHunger: false,
  fastMove: false,
  /**
   * Master debug-overlay switch: the tile/exits watermark, NPC name labels, the
   * mission-status line, the shortcuts menu, attack + enemy hitboxes, and the
   * controls hint all follow this. Off by default; toggle in-game with the
   * backtick (`) key (dev builds only).
   */
  overlays: false,
};

/** Fires 'toggle' with the new `debug.overlays` value whenever debug mode flips. */
export const debugEvents = new Phaser.Events.EventEmitter();

/** Flip the master debug overlay switch and notify listeners. */
export function toggleDebug(): void {
  debug.overlays = !debug.overlays;
  debugEvents.emit('toggle', debug.overlays);
}

/** Hunger interval while fast-hunger is on. */
export const FAST_HUNGER_MS = 3000;
/** Movement multiplier while fast-move is on. */
export const FAST_MOVE_MULT = 2.6;
