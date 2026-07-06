import Phaser from 'phaser';
import { GAME } from '../config/gameConfig';
import { InputManager } from '../input/InputManager';
import { CUTSCENES } from '../data/cutscenes';
import { music } from '../audio/Music';
import { startNewGame } from './flow';

/**
 * Rolls the credits (placeholder content) over a calm backdrop, then shows
 * "The End" with a prompt to play again (which restarts from the intro).
 * Interact (Z / A) skips the roll, then plays again.
 */
export class CreditsScene extends Phaser.Scene {
  private controls!: InputManager;
  private roll!: Phaser.GameObjects.Container;
  private atEnd = false;

  constructor() {
    super('Credits');
  }

  create(): void {
    this.atEnd = false;
    music.play('credits');
    const W = GAME.WIDTH;
    const H = GAME.HEIGHT;
    this.add.rectangle(0, 0, W, H, 0x1a2a1a).setOrigin(0, 0);
    // Real farm-at-sunset backdrop behind the roll, if provided.
    if (this.textures.exists('cut_end_credits')) {
      const bg = this.add.image(W / 2, H / 2, 'cut_end_credits');
      bg.setScale(Math.max(W / bg.width, H / bg.height)).setAlpha(0.55);
    }

    const lines = CUTSCENES.credits.map((line, i) =>
      this.add
        .text(W / 2, i * 56, line, {
          fontFamily: 'monospace',
          fontSize: i === 0 ? '48px' : '32px',
          color: i === 0 ? '#ffe6a0' : '#e8e8e8',
        })
        .setOrigin(0.5, 0),
    );
    this.roll = this.add.container(0, H + 40, lines);
    const travel = H + 40 + lines.length * 56 + 80;

    // Constant scroll speed (px/sec) so the pace is the same regardless of how
    // many credit lines there are — lower this to slow the roll further.
    const SCROLL_SPEED = 90;
    this.tweens.add({
      targets: this.roll,
      y: this.roll.y - travel,
      duration: (travel / SCROLL_SPEED) * 1000,
      ease: 'Linear',
      onComplete: () => this.showTheEnd(),
    });

    this.controls = new InputManager(this);
  }

  override update(): void {
    this.controls.update();
    if (!this.controls.justPressed('interact')) return;
    if (this.atEnd) {
      startNewGame(this);
    } else {
      // Skip the roll → straight to The End.
      this.tweens.killTweensOf(this.roll);
      this.roll.destroy();
      this.showTheEnd();
    }
  }

  private showTheEnd(): void {
    if (this.atEnd) return;
    this.atEnd = true;
    // Real "The End" backdrop (dusk farm), if provided, over the credits roll.
    if (this.textures.exists('cut_end_theend')) {
      const bg = this.add.image(GAME.WIDTH / 2, GAME.HEIGHT / 2, 'cut_end_theend');
      bg.setScale(Math.max(GAME.WIDTH / bg.width, GAME.HEIGHT / bg.height));
    }
    this.add
      .text(GAME.WIDTH / 2, GAME.HEIGHT / 2 - 24, 'The End.', {
        fontFamily: 'monospace',
        fontSize: '80px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.add
      .text(GAME.WIDTH / 2, GAME.HEIGHT / 2 + 72, 'Press Z / A to play again', {
        fontFamily: 'monospace',
        fontSize: '32px',
        color: '#9aa',
      })
      .setOrigin(0.5);
  }
}
