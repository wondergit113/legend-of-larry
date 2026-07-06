import Phaser from 'phaser';
import { GAME } from '../config/gameConfig';
import { MISSION_ORDER } from '../data/missions';
import { gameState } from '../state/GameState';
import type { ResourceId } from '../types';
import { debug, debugEvents, toggleDebug } from './debugState';

const DIGIT_KEYS = ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE'] as const;

/**
 * Dev-only testing shortcuts (no-op in a production build). Installed by the
 * Overworld/Combat. The backtick (`) key toggles the whole debug overlay; the
 * action shortcuts only fire while debug mode is ON.
 *
 *   `    toggle debug mode (overlays + hitboxes + shortcuts)
 *   1–5  complete one mission     0  complete all
 *   G    grant a stack of items   F  full heal
 *   H    toggle fast hunger       V  toggle fast movement
 *   (M is reserved for the player-facing music mute — see MusicManager.)
 */
export function installDebug(scene: Phaser.Scene): void {
  if (!debug.enabled) return;
  const kb = scene.input.keyboard;
  if (!kb) return;

  const toast = (msg: string): void => {
    const t = scene.add
      .text(GAME.WIDTH / 2, 232, msg, {
        fontFamily: 'monospace',
        fontSize: '32px',
        color: '#aeefff',
        backgroundColor: '#000000aa',
        padding: { x: 12, y: 8 },
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(200);
    scene.tweens.add({ targets: t, alpha: 0, delay: 700, duration: 600, onComplete: () => t.destroy() });
  };

  // The one master toggle — always live so you can turn debug mode back on.
  kb.on('keydown-BACKTICK', () => {
    toggleDebug();
    toast(`debug mode ${debug.overlays ? 'ON' : 'OFF'}`);
  });

  // Action shortcuts only do anything while debug mode is on.
  const onIf = (handler: () => void) => () => {
    if (debug.overlays) handler();
  };

  kb.on('keydown-G', onIf(() => {
    const give: [ResourceId, number][] = [
      ['stick', 10],
      ['stone', 10],
      ['berry', 10],
      ['spear', 5],
      ['wool', 1],
    ];
    for (const [res, n] of give) gameState.addItem(res, n);
    toast('debug: +items');
  }));
  kb.on('keydown-F', onIf(() => {
    gameState.setHp(gameState.maxHp);
    toast('debug: full heal');
  }));
  kb.on('keydown-H', onIf(() => {
    debug.fastHunger = !debug.fastHunger;
    toast(`debug: fast hunger ${debug.fastHunger ? 'ON' : 'OFF'}`);
  }));
  kb.on('keydown-V', onIf(() => {
    debug.fastMove = !debug.fastMove;
    toast(`debug: fast move ${debug.fastMove ? 'ON' : 'OFF'}`);
  }));
  kb.on('keydown-ZERO', onIf(() => {
    MISSION_ORDER.forEach((id) => gameState.debugComplete(id));
    toast('debug: all missions complete');
  }));
  MISSION_ORDER.forEach((id, i) => {
    kb.on(`keydown-${DIGIT_KEYS[i]}`, onIf(() => {
      gameState.debugComplete(id);
      toast(`debug: ${id} complete`);
    }));
  });

  // Shortcuts menu — shown only while debug mode is on.
  const menu = scene.add
    .text(GAME.WIDTH - 16, GAME.HEIGHT - 16, '` debug   1-5 mission  0 all  G items  F heal  H hunger  V move   (M mute)', {
      fontFamily: 'monospace',
      fontSize: '32px',
      color: '#5a6a7a',
    })
    .setOrigin(1, 1)
    .setScrollFactor(0)
    .setDepth(200)
    .setVisible(debug.overlays);

  const onToggle = (on: boolean): void => {
    menu.setVisible(on);
  };
  debugEvents.on('toggle', onToggle);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => debugEvents.off('toggle', onToggle));
}
