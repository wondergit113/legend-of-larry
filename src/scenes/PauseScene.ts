import Phaser from 'phaser';
import { GAME } from '../config/gameConfig';
import { InputManager } from '../input/InputManager';
import { sfx } from '../audio/Sfx';
import { startNewGame } from './flow';

/**
 * Pause overlay, launched on top of a paused Overworld (toggle with Q / Start).
 * Resume drops straight back into the running game. New Game requires an explicit
 * confirmation whose cursor starts on "No", so it can't be triggered by a stray
 * double-tap — you must move to "Yes" and confirm.
 */
type Mode = 'menu' | 'confirm';

export class PauseScene extends Phaser.Scene {
  private controls!: InputManager;
  private mode: Mode = 'menu';
  private selected = 0;
  private prompt!: Phaser.GameObjects.Text;
  private options: Phaser.GameObjects.Text[] = [];
  private hint!: Phaser.GameObjects.Text;
  private leaving = false;
  /** The gameplay scene that was paused (resumed on Resume). */
  private pausedScene = 'Overworld';

  constructor() {
    super('Pause');
  }

  init(data: { pausedScene?: string }): void {
    this.pausedScene = data?.pausedScene ?? 'Overworld';
  }

  create(): void {
    this.mode = 'menu';
    this.selected = 0;
    this.options = [];
    this.leaving = false;

    const W = GAME.WIDTH;
    const H = GAME.HEIGHT;
    this.add.rectangle(0, 0, W, H, 0x000000, 0.6).setOrigin(0, 0);
    this.add.rectangle(W / 2, H / 2, 780, 704, 0x121826, 0.97).setStrokeStyle(4, 0xffffff, 0.5);
    // Game logo as the header (up top so it clears the menu below).
    const logo = this.add.image(W / 2, H / 2 - 150, 'title').setOrigin(0.5);
    logo.setScale(Math.min(1, (W * 0.36) / logo.width));
    this.prompt = this.add
      .text(W / 2, H / 2 + 75, '', {
        fontFamily: 'monospace',
        fontSize: '30px',
        color: '#c9c9c9',
        align: 'center',
        wordWrap: { width: 640 },
      })
      .setOrigin(0.5);
    this.hint = this.add
      .text(W / 2, H / 2 + 260, '', { fontFamily: 'monospace', fontSize: '26px', color: '#8a94a6' })
      .setOrigin(0.5);

    this.controls = new InputManager(this);
    this.showMenu();
  }

  override update(): void {
    if (this.leaving) return;
    this.controls.update();

    if (this.controls.justPressed('up')) this.move(-1);
    else if (this.controls.justPressed('down')) this.move(1);
    else if (this.controls.justPressed('left')) this.move(-1);
    else if (this.controls.justPressed('right')) this.move(1);

    if (this.controls.justPressed('interact')) this.select();
    // Q / Start and the attack (X/B = back) button back out a level.
    else if (this.controls.justPressed('pause') || this.controls.justPressed('attack')) this.back();
  }

  // --- Screens ---------------------------------------------------------------

  private showMenu(): void {
    this.mode = 'menu';
    this.selected = 0;
    this.prompt.setText('');
    const pad = this.controls.hasPad();
    this.hint.setText(pad ? 'A select    Start resume' : 'Z select    Q resume');
    this.setOptions(['Resume', 'New Game'], GAME.HEIGHT / 2 + 70, 68);
  }

  private showConfirm(): void {
    this.mode = 'confirm';
    this.selected = 0; // default to "No"
    this.prompt.setText('Start a new game?\nYour current progress will be lost.');
    const pad = this.controls.hasPad();
    this.hint.setText(pad ? 'A select    B back' : 'Z select    X back');
    this.setOptions(['No', 'Yes'], GAME.HEIGHT / 2 + 175, 64, true);
  }

  // --- Actions ---------------------------------------------------------------

  private select(): void {
    sfx.confirm();
    if (this.mode === 'menu') {
      if (this.selected === 0) this.resume();
      else this.showConfirm();
      return;
    }
    // confirm
    if (this.selected === 1) this.newGame();
    else this.showMenu();
  }

  private back(): void {
    if (this.mode === 'confirm') {
      sfx.confirm();
      this.showMenu();
    } else {
      this.resume();
    }
  }

  private resume(): void {
    this.leaving = true;
    this.scene.resume(this.pausedScene);
    this.scene.stop();
  }

  private newGame(): void {
    this.leaving = true;
    // Tear down every gameplay scene (whichever we paused from) before restarting.
    this.scene.stop('Overworld');
    this.scene.stop('Combat');
    this.scene.stop('Cave');
    this.scene.stop('UI');
    startNewGame(this); // wipes the save and starts the intro (replaces this scene)
  }

  // --- Option rendering ------------------------------------------------------

  private move(delta: number): void {
    const n = this.options.length;
    this.selected = (this.selected + delta + n) % n;
    sfx.blipText();
    this.refresh();
  }

  private setOptions(labels: string[], y: number, gap: number, horizontal = false): void {
    this.options.forEach((t) => t.destroy());
    const W = GAME.WIDTH;
    this.options = labels.map((label, i) => {
      const x = horizontal ? W / 2 + (i === 0 ? -140 : 140) : W / 2;
      const oy = horizontal ? y : y + i * gap;
      return this.add
        .text(x, oy, label, { fontFamily: 'monospace', fontSize: '40px', color: '#ffffff' })
        .setOrigin(0.5);
    });
    this.refresh();
  }

  private refresh(): void {
    this.options.forEach((t, i) => {
      const on = i === this.selected;
      t.setColor(on ? '#ffe6a0' : '#8a94a6');
      const base = t.text.replace(/^► /, '');
      t.setText(on ? `► ${base}` : base);
    });
  }
}
