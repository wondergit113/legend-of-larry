import Phaser from 'phaser';
import { GAME } from '../config/gameConfig';
import { PLACEHOLDER } from '../config/assetManifest';
import { debug, debugEvents } from '../debug/debugState';
import type { Player } from '../entities/Player';

/**
 * Shared layout + helpers for the single-room cave interiors (the saber-tooth
 * CombatScene and the D3 CaveScene). Both frame a dark-dirt floor with rock
 * walls on the top and sides and a narrow entrance/exit gap at the bottom
 * centre — you walk down through the gap to leave.
 */
export const CAVE = {
  /** Where Larry appears (just inside the bottom entrance). */
  spawn: { x: GAME.WIDTH / 2, y: 900 },
  /** Bottom exit gap (walk down through it to leave). */
  exit: { x: 820, w: 280 },
  /** Invisible wall collisions framing the room (the gap is between the two bottom rects). */
  walls: [
    { x: 0, y: 0, w: GAME.WIDTH, h: 180 }, // top
    { x: 0, y: 0, w: 250, h: GAME.HEIGHT }, // left
    { x: GAME.WIDTH - 250, y: 0, w: 250, h: GAME.HEIGHT }, // right
    { x: 0, y: 970, w: 820, h: 110 }, // bottom-left (up to the exit gap)
    { x: 1100, y: 970, w: 820, h: 110 }, // bottom-right (after the exit gap)
  ],
};

/** Draw the cave background (cover-fit), or a dark tinted fallback if unloaded. */
export function addCaveBackground(scene: Phaser.Scene, key: string): void {
  const hasArt = scene.textures.exists(key);
  const bg = scene.add
    .image(0, 0, hasArt ? key : PLACEHOLDER.GROUND)
    .setOrigin(0, 0)
    .setDisplaySize(GAME.WIDTH, GAME.HEIGHT);
  if (!hasArt) bg.setTint(0x2a2832);
}

/** Add the invisible cave walls and collide the player with them. */
export function addCaveWalls(scene: Phaser.Scene, player: Player): void {
  const group = scene.physics.add.staticGroup();
  for (const w of CAVE.walls) {
    const body = group.create(w.x + w.w / 2, w.y + w.h / 2, PLACEHOLDER.SOLID) as Phaser.Physics.Arcade.Sprite;
    body.setVisible(false).setDisplaySize(w.w, w.h);
    body.refreshBody();
  }
  scene.physics.add.collider(player, group);
}

/** A "▼ exit" hint over the bottom entrance — debug-only (the entrance is obvious). */
export function addCaveExitHint(scene: Phaser.Scene): void {
  const hint = scene.add
    .text(CAVE.exit.x + CAVE.exit.w / 2, GAME.HEIGHT - 40, '▼ exit', {
      fontFamily: 'monospace',
      fontSize: '32px',
      color: '#9aa',
    })
    .setOrigin(0.5, 1)
    .setVisible(debug.overlays);
  const onToggle = (on: boolean): void => {
    hint.setVisible(on);
  };
  debugEvents.on('toggle', onToggle);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => debugEvents.off('toggle', onToggle));
}
