import Phaser from 'phaser';
import { GAME } from '../config/gameConfig';
import { InputManager } from '../input/InputManager';
import { Player } from '../entities/Player';
import { Enemy } from '../entities/Enemy';
import { ENEMIES } from '../data/enemies';
import { applyContactDamage, performAttack } from '../combat/CombatSystem';
import { installDebug } from '../debug/DebugSystem';
import { gameState } from '../state/GameState';
import { music } from '../audio/Music';
import { CAVE, addCaveBackground, addCaveWalls, addCaveExitHint } from './cave';
import type { OverworldScene } from './OverworldScene';

/**
 * The A1 cave interior (Tech Spec §6). Launched on top of a paused Overworld
 * when Larry walks into the cave mouth. The saber-tooth is here only while the
 * HUNT is active and undefeated; otherwise it's an empty cave. Larry leaves by
 * walking back out the bottom exit (or automatically on victory); dying respawns
 * him at the Settlement. UIScene (hearts) stays over the top.
 */
export class CombatScene extends Phaser.Scene {
  private controls!: InputManager;
  private player!: Player;
  private enemies!: Phaser.Physics.Arcade.Group;
  private resolved = false;

  constructor() {
    super('Combat');
  }

  create(): void {
    this.resolved = false;
    this.physics.world.setBounds(0, 0, GAME.WIDTH, GAME.HEIGHT);

    addCaveBackground(this, 'cave_saber');
    addCaveExitHint(this); // debug-only

    this.controls = new InputManager(this);
    this.player = new Player(this, CAVE.spawn.x, CAVE.spawn.y);
    this.player.setDepth(5);
    addCaveWalls(this, this.player);

    this.enemies = this.physics.add.group();
    const saberPresent = gameState.missions.HUNT === 'active' && !gameState.saberToothDefeated;
    if (saberPresent) {
      const sx = Phaser.Math.Between(320, GAME.WIDTH - 320);
      const sy = Phaser.Math.Between(184, 384);
      const saber = new Enemy(this, sx, sy, ENEMIES.saberTooth);
      saber.onDeath = () => this.win();
      this.enemies.add(saber);
    }
    // Boss theme while the saber-tooth stalks the cave; calm cave ambient once it's gone.
    music.play(saberPresent ? 'boss' : 'cave');

    this.physics.add.overlap(this.player, this.enemies, (_p: unknown, obj: unknown) => {
      const landed = applyContactDamage(this.player, obj as Enemy, this.time.now);
      if (landed && gameState.hp <= 0) this.die();
    });

    installDebug(this);

    // Un-pausing shouldn't re-read the held key as a fresh press.
    this.events.off(Phaser.Scenes.Events.RESUME);
    this.events.on(Phaser.Scenes.Events.RESUME, () => this.controls.resync());
  }

  override update(): void {
    this.controls.update(); // snapshot input edges first
    // Pause (Q / Start) — available during the fight, not the win/exit beat.
    if (!this.resolved && this.controls.justPressed('pause')) {
      this.scene.launch('Pause', { pausedScene: 'Combat' });
      this.scene.pause();
      return;
    }
    if (this.resolved) {
      // Freeze Larry during the victory/exit pause: stop moving AND drop to idle
      // so his walk cycle doesn't keep looping until the scene closes.
      this.player.freeze();
      return;
    }
    const time = this.time.now;
    this.player.update(this.controls);
    if (this.controls.justPressed('attack')) {
      performAttack(this, this.player, time, { enemies: this.enemies });
    }
    for (const obj of this.enemies.getChildren()) {
      (obj as Enemy).updateAI(this.player.x, this.player.y, time);
    }
    // Walk out the bottom to leave the cave (feet at the world edge).
    if ((this.player.body as Phaser.Physics.Arcade.Body).bottom >= GAME.HEIGHT - 1) this.leave();
  }

  /** Saber-tooth defeated → flag it, then return to the overworld. */
  private win(): void {
    if (this.resolved) return;
    this.resolved = true;
    gameState.saberToothDefeated = true;
    gameState.checkHuntComplete();
    this.add
      .text(GAME.WIDTH / 2, GAME.HEIGHT / 2, 'The saber-tooth falls!', {
        fontFamily: 'monospace',
        fontSize: '40px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.time.delayedCall(900, () => this.returnToOverworld());
  }

  /** Larry walked out without finishing (or there was nothing to fight). */
  private leave(): void {
    if (this.resolved) return;
    this.resolved = true;
    this.returnToOverworld();
  }

  /** Death in the cave → respawn at the Settlement. */
  private die(): void {
    if (this.resolved) return;
    this.resolved = true;
    (this.scene.get('Overworld') as OverworldScene).requestRespawn();
    this.scene.stop();
    this.scene.resume('Overworld');
  }

  private returnToOverworld(): void {
    this.scene.stop();
    this.scene.resume('Overworld');
  }
}
