import Phaser from 'phaser';
import { GAME } from '../config/gameConfig';
import { InputManager } from '../input/InputManager';
import { SaveSystem } from '../save/SaveSystem';
import { sfx } from '../audio/Sfx';
import { music } from '../audio/Music';
import { resumeGame, startNewGame } from './flow';

/** True once the loading splash has been dismissed (or if there's no splash). */
const gameStarted = (): boolean => {
  const w = window as unknown as { __larryStarted?: boolean; __larrySplash?: unknown };
  return w.__larryStarted === true || w.__larrySplash === undefined;
};

/**
 * Title / load screen shown on boot: the intro title-card art behind the game
 * logo, the intro theme playing, and a menu. Continue only appears when a save
 * exists; otherwise it's New Game only.
 */
export class TitleScene extends Phaser.Scene {
  private controls!: InputManager;
  private options: { label: string; action: () => void }[] = [];
  private optionTexts: Phaser.GameObjects.Text[] = [];
  private hintText!: Phaser.GameObjects.Text;
  private selected = 0;
  private chosen = false;
  /** True once the intro animation finishes and the menu is interactive. */
  private ready = false;
  /** True once we've accepted the splash dismissal and cleared its input edge. */
  private live = false;

  constructor() {
    super('Title');
  }

  create(): void {
    this.chosen = false;
    this.ready = false;
    this.live = false;
    this.selected = 0;
    const W = GAME.WIDTH;
    const H = GAME.HEIGHT;

    // Backdrop: the intro title-card art, cover-fit and slightly dimmed.
    if (this.textures.exists('cut_intro_06')) {
      const bg = this.add.image(W / 2, H / 2, 'cut_intro_06');
      bg.setScale(Math.max(W / bg.width, H / bg.height));
    } else {
      this.add.rectangle(0, 0, W, H, 0x121826).setOrigin(0, 0);
    }
    this.add.rectangle(0, 0, W, H, 0x000000, 0.35).setOrigin(0, 0);

    // Game logo — fades in and drifts down a few pixels over ~1s, then the menu appears.
    const logoY = H * 0.32;
    const logo = this.add.image(W / 2, logoY - 30, 'title').setOrigin(0.5).setAlpha(0);
    logo.setScale(Math.min(1, (W * 0.5) / logo.width));
    this.tweens.add({
      targets: logo,
      y: logoY,
      alpha: 1,
      duration: 1000,
      ease: 'Sine.Out',
      onComplete: () => this.revealMenu(),
    });

    music.play('intro');

    // Menu — Continue only when there's a save to load. Hidden until the logo lands.
    this.options = [];
    if (SaveSystem.has()) this.options.push({ label: 'Continue', action: () => resumeGame(this) });
    this.options.push({ label: 'New Game', action: () => startNewGame(this) });

    this.optionTexts = this.options.map((o, i) =>
      this.add
        .text(W / 2, H * 0.62 + i * 66, o.label, {
          fontFamily: 'monospace',
          fontSize: '44px',
          color: '#ffffff',
          stroke: '#000000',
          strokeThickness: 6,
          shadow: { offsetX: 0, offsetY: 3, color: '#000000', blur: 6, fill: true },
        })
        .setOrigin(0.5)
        .setAlpha(0),
    );

    this.controls = new InputManager(this);
    this.hintText = this.add
      .text(W / 2, H - 56, this.controls.hasPad() ? 'A select' : 'Z select', {
        fontFamily: 'monospace',
        fontSize: '28px',
        color: '#c9c9c9',
        stroke: '#000000',
        strokeThickness: 4,
        shadow: { offsetX: 0, offsetY: 2, color: '#000000', blur: 4, fill: true },
      })
      .setOrigin(0.5)
      .setAlpha(0);

    this.refresh();
  }

  /** Fade the menu in once the logo animation has settled, and accept input. */
  private revealMenu(): void {
    this.ready = true;
    this.controls.resync(); // a key held during the intro shouldn't count as a press
    this.tweens.add({
      targets: [...this.optionTexts, this.hintText],
      alpha: 1,
      duration: 300,
      ease: 'Sine.Out',
    });
  }

  override update(): void {
    if (this.chosen || !this.ready) return;
    // Hold input until the loading splash is dismissed, then swallow the very
    // gesture that dismissed it so it doesn't also select a menu option.
    if (!this.live) {
      if (!gameStarted()) return;
      this.live = true;
      this.controls.resync();
      return;
    }
    this.controls.update();
    if (this.controls.justPressed('up')) this.move(-1);
    else if (this.controls.justPressed('down')) this.move(1);
    if (this.controls.justPressed('interact')) this.select();
  }

  private move(delta: number): void {
    const n = this.options.length;
    this.selected = (this.selected + delta + n) % n;
    sfx.blipText();
    this.refresh();
  }

  private refresh(): void {
    this.optionTexts.forEach((t, i) => {
      const on = i === this.selected;
      t.setColor(on ? '#ffe6a0' : '#9aa');
      t.setText(on ? `► ${this.options[i].label}` : this.options[i].label);
    });
  }

  private select(): void {
    this.chosen = true;
    sfx.confirm();
    this.options[this.selected].action();
  }
}
