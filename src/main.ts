import Phaser from 'phaser';
import { GAME } from './config/gameConfig';
import { BootScene } from './scenes/BootScene';
import { PreloadScene } from './scenes/PreloadScene';
import { TitleScene } from './scenes/TitleScene';
import { OverworldScene } from './scenes/OverworldScene';
import { CombatScene } from './scenes/CombatScene';
import { UIScene } from './scenes/UIScene';
import { DialogueOverlay } from './scenes/DialogueOverlay';
import { CutsceneScene } from './scenes/CutsceneScene';
import { CreditsScene } from './scenes/CreditsScene';
import { PauseScene } from './scenes/PauseScene';
import { CaveScene } from './scenes/CaveScene';

/**
 * Game entry point. Internal resolution 480×270, integer-scaled to fill the
 * window at 16:9 (×4 = 1080p), nearest-neighbour pixel art.
 */
const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME.WIDTH,
  height: GAME.HEIGHT,
  backgroundColor: GAME.BACKGROUND,
  pixelArt: true,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false,
    },
  },
  input: {
    // Keyboard is on by default; enable gamepads (browser Gamepad API — works
    // for controllers in any browser, including on macOS).
    gamepad: true,
  },
  scene: [
    BootScene,
    PreloadScene,
    TitleScene,
    OverworldScene,
    CombatScene,
    CaveScene,
    UIScene,
    DialogueOverlay,
    CutsceneScene,
    CreditsScene,
    PauseScene,
  ],
};

new Phaser.Game(config);
