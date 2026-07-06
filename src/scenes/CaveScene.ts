import Phaser from 'phaser';
import { GAME } from '../config/gameConfig';
import { InputManager } from '../input/InputManager';
import { Player } from '../entities/Player';
import { installDebug } from '../debug/DebugSystem';
import { music } from '../audio/Music';
import { CAVE, addCaveBackground, addCaveWalls, addCaveExitHint } from './cave';

/**
 * The D3 cave interior — a quiet, non-combat room with the tribe's cave
 * drawings on the wall (the art already depicts them). Launched on top of a
 * paused Overworld when Larry walks into D3's cave mouth; he leaves by walking
 * down through the bottom entrance, which resumes the Overworld where he stood.
 */
export class CaveScene extends Phaser.Scene {
  private controls!: InputManager;
  private player!: Player;
  private resolved = false;

  constructor() {
    super('Cave');
  }

  create(): void {
    this.resolved = false;
    this.physics.world.setBounds(0, 0, GAME.WIDTH, GAME.HEIGHT);

    addCaveBackground(this, 'cave_d3');
    addCaveExitHint(this); // debug-only

    this.controls = new InputManager(this);
    this.player = new Player(this, CAVE.spawn.x, CAVE.spawn.y);
    this.player.setDepth(5);
    addCaveWalls(this, this.player);

    music.play('cave');
    installDebug(this);

    // Un-pausing shouldn't re-read the held key as a fresh press.
    this.events.off(Phaser.Scenes.Events.RESUME);
    this.events.on(Phaser.Scenes.Events.RESUME, () => this.controls.resync());
  }

  override update(): void {
    this.controls.update();
    if (!this.resolved && this.controls.justPressed('pause')) {
      this.scene.launch('Pause', { pausedScene: 'Cave' });
      this.scene.pause();
      return;
    }
    if (this.resolved) {
      this.player.freeze();
      return;
    }
    this.player.update(this.controls);
    // Walk out the bottom entrance to leave.
    if ((this.player.body as Phaser.Physics.Arcade.Body).bottom >= GAME.HEIGHT - 1) this.leave();
  }

  private leave(): void {
    if (this.resolved) return;
    this.resolved = true;
    this.scene.stop();
    this.scene.resume('Overworld');
  }
}
