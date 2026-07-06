import Phaser from 'phaser';
import { GAME } from '../config/gameConfig';
import { InputManager } from '../input/InputManager';
import { sfx } from '../audio/Sfx';

export interface DialogueData {
  speaker?: string;
  bubbles: string[];
  onDone?: () => void;
}

/**
 * DialogueOverlay (Tech Spec §9): a parallel scene that shows a bottom dialogue
 * box and steps through a sequence of bubbles, advancing on the interact key
 * (Z). Larry never speaks, so bubbles are simply the giver's lines in order.
 * The Overworld pauses player input while this is open and resumes via onDone.
 */
export class DialogueOverlay extends Phaser.Scene {
  private bubbles: string[] = [];
  private index = 0;
  private speaker?: string;
  private onDone?: () => void;

  private textObj!: Phaser.GameObjects.Text;
  private controls!: InputManager;

  constructor() {
    super('Dialogue');
  }

  init(data: DialogueData): void {
    this.bubbles = data.bubbles.length ? data.bubbles : ['...'];
    this.speaker = data.speaker;
    this.onDone = data.onDone;
    this.index = 0;
  }

  create(): void {
    const W = GAME.WIDTH;
    const H = GAME.HEIGHT;
    const boxH = 256;

    this.add
      .rectangle(W / 2, H - boxH / 2 - 24, W - 64, boxH, 0x10101a, 0.92)
      .setStrokeStyle(4, 0xffffff, 0.6);

    if (this.speaker) {
      this.add.text(64, H - boxH - 8, this.speaker, {
        fontFamily: 'monospace',
        fontSize: '32px',
        color: '#ffd479',
      });
    }

    this.textObj = this.add.text(64, H - boxH + 24, '', {
      fontFamily: 'monospace',
      fontSize: '32px',
      color: '#ffffff',
      wordWrap: { width: W - 128 },
      lineSpacing: 8,
    });

    // Fresh InputManager seeds its edge state from the current held buttons, so
    // the same press that opened the dialogue doesn't instantly advance it.
    this.controls = new InputManager(this);

    // Show only the active device's advance button, not both.
    this.add
      .text(W - 64, H - 48, this.controls.hasPad() ? '▶ A' : '▶ Z', {
        fontFamily: 'monospace',
        fontSize: '32px',
        color: '#9aa',
      })
      .setOrigin(1, 1);

    this.render();
  }

  override update(): void {
    this.controls.update();
    if (this.controls.justPressed('interact')) this.advance();
  }

  private render(): void {
    this.textObj.setText(this.bubbles[this.index]);
    sfx.blipText();
  }

  private advance(): void {
    this.index += 1;
    if (this.index >= this.bubbles.length) {
      const done = this.onDone;
      this.scene.stop();
      done?.();
      return;
    }
    this.render();
  }
}
