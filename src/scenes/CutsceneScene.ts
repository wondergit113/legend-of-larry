import Phaser from 'phaser';
import { GAME } from '../config/gameConfig';
import { InputManager } from '../input/InputManager';
import { sfx } from '../audio/Sfx';
import type { Panel } from '../data/cutscenes';

export type CutsceneNext = (scene: Phaser.Scene) => void;

export interface CutsceneChoice {
  caption: string;
  options: { label: string; next: CutsceneNext }[];
}

export interface CutsceneConfig {
  panels: Panel[];
  /** Shown after the last panel; pick an option to branch. */
  choice?: CutsceneChoice;
  /** Run after the last panel when there's no choice. */
  onComplete?: CutsceneNext;
}

/**
 * Reusable still-panel cutscene player (Tech Spec §10). Plays a sequence of
 * caption panels (placeholder tinted backgrounds for now), advancing on Z and
 * skippable with X. After the last panel it either shows a choice menu or runs
 * onComplete. Used for the intro, both endings, and the cave-fire choice.
 */
export class CutsceneScene extends Phaser.Scene {
  private config!: CutsceneConfig;
  private index = 0;
  private choosing = false;
  private selected = 0;

  private bg!: Phaser.GameObjects.Rectangle;
  private panelImg!: Phaser.GameObjects.Image;
  private titleImg!: Phaser.GameObjects.Image;
  private title!: Phaser.GameObjects.Text;
  private speaker!: Phaser.GameObjects.Text;
  private caption!: Phaser.GameObjects.Text;
  private hintBox!: Phaser.GameObjects.Container;
  private optionTexts: Phaser.GameObjects.Text[] = [];

  private controls!: InputManager;

  constructor() {
    super('Cutscene');
  }

  init(config: CutsceneConfig): void {
    this.config = config;
    this.index = 0;
    this.choosing = false;
    this.selected = 0;
    this.optionTexts = [];
  }

  create(): void {
    const W = GAME.WIDTH;
    const H = GAME.HEIGHT;

    this.bg = this.add.rectangle(0, 0, W, H, 0x10101a).setOrigin(0, 0);
    // Real still panel (cover-fits the frame); sits above the tint, below the text.
    this.panelImg = this.add.image(W / 2, H / 2, '__MISSING').setVisible(false);
    this.title = this.add
      .text(W / 2, H / 2 - 120, '', { fontFamily: 'monospace', fontSize: '80px', color: '#ffe6a0' })
      .setOrigin(0.5);
    // Title logo (intro title card); sits in the upper third, hidden by default.
    this.titleImg = this.add.image(W / 2, H * 0.34, 'title').setVisible(false);

    this.add.rectangle(W / 2, H - 120, W - 64, 208, 0x000000, 0.7).setStrokeStyle(4, 0xffffff, 0.5);
    this.speaker = this.add.text(64, H - 216, '', {
      fontFamily: 'monospace',
      fontSize: '32px',
      color: '#ffd479',
    });
    this.caption = this.add.text(64, H - 176, '', {
      fontFamily: 'monospace',
      fontSize: '32px',
      color: '#ffffff',
      wordWrap: { width: W - 128 },
      lineSpacing: 8,
    });
    this.controls = new InputManager(this);
    const pad = this.controls.hasPad();
    this.hintBox = this.add.container(0, 0);
    // Button glyph bright, action word dimmed, so the two read as distinct.
    const btn = (t: string): { text: string } => ({ text: t });
    const word = (t: string): { text: string; dark: boolean } => ({ text: t, dark: true });
    this.renderHint(
      pad
        ? [btn('A '), word('Proceed'), btn('    B '), word('skip')]
        : [btn('Z '), word('Proceed'), btn('    X '), word('skip')],
    );

    this.renderPanel();
  }

  /** Render the corner hint as right-aligned two-tone segments (bright button
   * glyphs, dimmed action words). Kept a safe margin in from the frame edge so
   * it never clips on the scaled display. */
  private renderHint(segments: { text: string; dark?: boolean }[]): void {
    this.hintBox.removeAll(true);
    const rightX = GAME.WIDTH - 40;
    const y = GAME.HEIGHT - 34;
    let x = rightX;
    for (let i = segments.length - 1; i >= 0; i--) {
      const seg = segments[i];
      const t = this.add
        .text(x, y, seg.text, {
          fontFamily: 'monospace',
          fontSize: '32px',
          color: seg.dark ? '#6f7883' : '#c8d2dd',
        })
        .setOrigin(1, 1);
      x -= t.width;
      this.hintBox.add(t);
    }
  }

  override update(): void {
    this.controls.update();
    if (this.choosing) {
      if (this.controls.justPressed('up')) this.moveSelection(-1);
      if (this.controls.justPressed('down')) this.moveSelection(1);
      if (this.controls.justPressed('interact')) this.confirmChoice();
      return;
    }
    if (this.controls.justPressed('interact')) this.advance();
    else if (this.controls.justPressed('attack')) this.skip();
  }

  private renderPanel(): void {
    const panel = this.config.panels[this.index];
    this.bg.setFillStyle(panel.tint ?? 0x10101a);
    this.showPanelImage(panel.image);
    this.title.setText(panel.title ?? '');
    this.showTitleImage(panel.titleImage);
    this.speaker.setText(panel.speaker ? `${panel.speaker}:` : '');
    this.caption.setText(panel.caption);
  }

  /** Show the title logo (scaled to ~55% width) for panels that have one. */
  private showTitleImage(key?: string): void {
    if (!key || !this.textures.exists(key)) {
      this.titleImg.setVisible(false);
      return;
    }
    this.titleImg.setTexture(key).setVisible(true);
    this.titleImg.setScale(Math.min(1, (GAME.WIDTH * 0.55) / this.titleImg.width));
  }

  /** Cover-fit the real still panel over the frame, or hide it (tint fallback). */
  private showPanelImage(key?: string): void {
    if (!key || !this.textures.exists(key)) {
      this.panelImg.setVisible(false);
      return;
    }
    this.panelImg.setTexture(key).setVisible(true);
    const scale = Math.max(GAME.WIDTH / this.panelImg.width, GAME.HEIGHT / this.panelImg.height);
    this.panelImg.setScale(scale).setPosition(GAME.WIDTH / 2, GAME.HEIGHT / 2);
  }

  private advance(): void {
    this.index += 1;
    if (this.index < this.config.panels.length) {
      this.renderPanel();
    } else {
      this.finishPanels();
    }
  }

  /** Skip jumps straight to the choice/onComplete. */
  private skip(): void {
    this.index = this.config.panels.length;
    this.finishPanels();
  }

  private finishPanels(): void {
    if (this.config.choice) this.enterChoice();
    else this.config.onComplete?.(this);
  }

  // --- Choice ----------------------------------------------------------------

  private enterChoice(): void {
    this.choosing = true;
    this.title.setText('');
    this.speaker.setText('');
    const pad = this.controls.hasPad();
    this.renderHint(
      pad
        ? [{ text: '↕ ' }, { text: 'choose', dark: true }, { text: '   A ' }, { text: 'select', dark: true }]
        : [{ text: '↕ ' }, { text: 'choose', dark: true }, { text: '   Z ' }, { text: 'select', dark: true }],
    );
    const choice = this.config.choice!;
    this.caption.setText(choice.caption);
    this.optionTexts = choice.options.map((opt, i) =>
      this.add
        .text(GAME.WIDTH / 2, GAME.HEIGHT / 2 + 40 + i * 56, opt.label, {
          fontFamily: 'monospace',
          fontSize: '40px',
          color: '#ffffff',
        })
        .setOrigin(0.5),
    );
    this.refreshSelection();
  }

  private moveSelection(delta: number): void {
    const n = this.config.choice!.options.length;
    this.selected = (this.selected + delta + n) % n;
    this.refreshSelection();
  }

  private refreshSelection(): void {
    this.optionTexts.forEach((t, i) => {
      const on = i === this.selected;
      t.setColor(on ? '#ffe6a0' : '#9aa');
      t.setText(`${on ? '► ' : '   '}${this.config.choice!.options[i].label}`);
    });
  }

  private confirmChoice(): void {
    sfx.confirm();
    this.config.choice!.options[this.selected].next(this);
  }
}
