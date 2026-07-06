import Phaser from 'phaser';
import { COMBAT } from '../config/gameConfig';
import { debug } from '../debug/debugState';
import type { EnemyDef } from '../data/enemies';

/**
 * A hostile creature (saber-tooth / mammoth). Chases Larry within its aggro
 * radius and periodically telegraphs (freeze + tint) then lunges. Takes damage
 * from attacks with knockback, and shows a small health bar. Enemies are created
 * fresh on each scene/room entry, so they always start at full HP (Tech Spec §6
 * "reset to full HP if Larry leaves").
 */
export class Enemy extends Phaser.Physics.Arcade.Sprite {
  readonly def: EnemyDef;
  hp: number;
  /** Called once when the enemy dies. */
  onDeath?: () => void;

  private nextCharge = 0;
  // Strike phases: wind-up (coil) -> lunge (pounce, moving) -> recover (coil).
  private windupUntil = 0;
  private lungeUntil = 0;
  private recoverUntil = 0;
  private lungeVx = 0;
  private lungeVy = 0;
  /** Whether the wide "pounce" hitbox is currently applied. */
  private wideBody = false;
  private dying = false;
  // Idle wander (used when Larry is out of aggro range).
  private wanderUntil = 0;
  private wanderVx = 0;
  private wanderVy = 0;
  private barBg: Phaser.GameObjects.Rectangle;
  private barFill: Phaser.GameObjects.Rectangle;
  private barW: number;
  /** Debug outline of the live collision body (toggled with B). */
  private hitboxDebug: Phaser.GameObjects.Rectangle;

  constructor(scene: Phaser.Scene, x: number, y: number, def: EnemyDef) {
    super(scene, x, y, def.texture);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.def = def;
    this.hp = def.hp;
    this.setDepth(4);

    // Scale the real sprite to its on-screen height; body covers the creature's
    // mass (a fraction of the frame, centred-low).
    this.setScale(def.spriteH / this.height);
    const body = this.body as Phaser.Physics.Arcade.Body;
    const bwFrac = def.bodyWFrac ?? 0.72;
    const bhFrac = def.bodyHFrac ?? 0.55;
    const boYFrac = def.bodyOffsetYFrac ?? 0.4;
    body.setSize(this.width * bwFrac, this.height * bhFrac);
    body.setOffset((this.width * (1 - bwFrac)) / 2, this.height * boYFrac); // centred, low
    body.setCollideWorldBounds(true);

    this.barW = this.displayWidth * 0.8;
    this.barBg = scene.add.rectangle(x, y, this.barW, 14, 0x000000, 0.6).setDepth(7);
    this.barFill = scene.add.rectangle(x, y, this.barW, 14, 0xff4040).setOrigin(0, 0.5).setDepth(7);
    this.refreshBar();

    // Debug hitbox outline (magenta), shown only when debug mode is on (key `).
    this.hitboxDebug = scene.add
      .rectangle(x, y, 10, 10, 0xff00ff, 0.18)
      .setStrokeStyle(3, 0xff00ff, 0.9)
      .setOrigin(0, 0)
      .setDepth(20)
      .setVisible(false);

    if (def.anim) this.play(def.anim.idle); // animated enemies start idle
  }

  /** Draw the live collision body so the hitbox (incl. the wide pounce) is
   * visible; follows the body each frame while debug mode is on. */
  private syncHitboxDebug(): void {
    if (!debug.overlays) {
      if (this.hitboxDebug.visible) this.hitboxDebug.setVisible(false);
      return;
    }
    const body = this.body as Phaser.Physics.Arcade.Body;
    this.hitboxDebug
      .setVisible(true)
      .setPosition(body.x, body.y)
      .setSize(body.width, body.height);
  }

  /** Play the animation for an AI state (no-op for static enemies). */
  private animate(state: keyof NonNullable<EnemyDef['anim']>): void {
    const a = this.def.anim;
    if (a) this.anims.play(a[state], true); // ignoreIfPlaying → no restart each frame
  }

  /**
   * Gentle idle roaming while Larry is out of aggro range: every couple of
   * seconds either pause or amble in a random direction at a fraction of chase
   * speed, bouncing off the world edges. Walks/idles the animation to match.
   */
  private wander(time: number, body: Phaser.Physics.Arcade.Body): void {
    this.setStrikeHitbox(false); // never striking while roaming
    if (time > this.wanderUntil) {
      this.wanderUntil = time + Phaser.Math.Between(1200, 2600);
      if (Math.random() < 0.35) {
        this.wanderVx = 0;
        this.wanderVy = 0; // a pause
      } else {
        const angle = Math.random() * Math.PI * 2;
        const speed = this.def.speed * 0.35;
        this.wanderVx = Math.cos(angle) * speed;
        this.wanderVy = Math.sin(angle) * speed;
      }
    }
    // Turn back at the edges so it doesn't press against a wall.
    if ((body.blocked.left && this.wanderVx < 0) || (body.blocked.right && this.wanderVx > 0)) {
      this.wanderVx = -this.wanderVx;
    }
    if ((body.blocked.up && this.wanderVy < 0) || (body.blocked.down && this.wanderVy > 0)) {
      this.wanderVy = -this.wanderVy;
    }
    body.setVelocity(this.wanderVx, this.wanderVy);

    const moving = this.wanderVx !== 0 || this.wanderVy !== 0;
    if (this.def.anim && this.wanderVx !== 0) this.setFlipX(this.wanderVx < 0);
    this.animate(moving ? 'walk' : 'idle');
  }

  /** Chase / telegraph / lunge behaviour. Call each frame from the scene. */
  updateAI(targetX: number, targetY: number, time: number): void {
    if (this.dying) return;
    const body = this.body as Phaser.Physics.Arcade.Body;
    const dist = Phaser.Math.Distance.Between(this.x, this.y, targetX, targetY);
    this.refreshBar();
    this.syncHitboxDebug();

    if (dist > this.def.aggro) {
      this.wander(time, body); // roam slowly until Larry comes within range
      return;
    }
    const angle = Phaser.Math.Angle.Between(this.x, this.y, targetX, targetY);
    // Face Larry — the art faces right natively, so flip when he's to the left.
    if (this.def.anim) this.setFlipX(targetX < this.x);

    // Widen the hitbox precisely during the pounce so the strike lands.
    this.setStrikeHitbox(time >= this.windupUntil && time < this.lungeUntil);

    // --- Active strike sequence: wind-up -> lunge -> recover -------------------
    if (time < this.windupUntil) {
      this.strikeFrame('coil'); // hold the coil, telegraphed with a tint
      body.setVelocity(0, 0);
      return;
    }
    if (time < this.lungeUntil) {
      this.strikeFrame('pounce'); // pounce frame, hopping a few px forward
      body.setVelocity(this.lungeVx, this.lungeVy);
      return;
    }
    if (time < this.recoverUntil) {
      this.strikeFrame('coil'); // settle back on the coil frame
      body.setVelocity(0, 0);
      return;
    }
    if (time > this.nextCharge) {
      this.beginStrike(time, angle);
      body.setVelocity(0, 0);
      return;
    }
    this.animate('walk'); // chasing
    body.setVelocity(Math.cos(angle) * this.def.speed, Math.sin(angle) * this.def.speed);
  }

  /** Kick off a strike: schedule the phases and precompute the short lunge. */
  private beginStrike(time: number, angle: number): void {
    const windup = this.def.strikeWindupMs ?? 300;
    const lunge = this.def.strikeLungeMs ?? 450;
    const recover = this.def.strikeRecoverMs ?? 0;
    this.windupUntil = time + windup;
    this.lungeUntil = this.windupUntil + lunge;
    this.recoverUntil = this.lungeUntil + recover;
    this.nextCharge = this.recoverUntil + 1600; // cooldown before the next strike

    const dist = this.def.strikeLungePx ?? (this.def.chargeSpeed * lunge) / 1000;
    const speed = lunge > 0 ? dist / (lunge / 1000) : 0;
    this.lungeVx = Math.cos(angle) * speed;
    this.lungeVy = Math.sin(angle) * speed;

    this.strikeFrame('coil');
    this.setTint(0xffcc55); // telegraph flash during the wind-up
    this.scene.time.delayedCall(windup, () => {
      if (!this.dying) this.clearTint();
    });
  }

  /** Hold a specific strike frame (coil = cell 3, pounce = cell 4). No-op for
   * static enemies. Explicit frames give the wind-up its half-second hold. */
  private strikeFrame(pose: 'coil' | 'pounce'): void {
    if (!this.def.anim) return;
    this.anims.stop();
    this.setFrame(pose === 'pounce' ? 4 : 3);
  }

  /** Swap between the resting hitbox and the wide "pounce" hitbox (both centred
   * on the body, so flipX is irrelevant). Guarded so it only changes on edges. */
  private setStrikeHitbox(wide: boolean): void {
    if (wide === this.wideBody) return;
    this.wideBody = wide;
    const frac = wide
      ? this.def.strikeBodyWFrac ?? this.def.bodyWFrac ?? 0.72
      : this.def.bodyWFrac ?? 0.72;
    const bhFrac = this.def.bodyHFrac ?? 0.55;
    const boYFrac = this.def.bodyOffsetYFrac ?? 0.4;
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(this.width * frac, this.height * bhFrac);
    body.setOffset((this.width * (1 - frac)) / 2, this.height * boYFrac);
  }

  takeDamage(dmg: number, fromX: number, fromY: number): void {
    if (this.dying) return;
    this.hp = Math.max(0, this.hp - dmg);
    this.refreshBar();

    const body = this.body as Phaser.Physics.Arcade.Body;
    const angle = Phaser.Math.Angle.Between(fromX, fromY, this.x, this.y);
    body.setVelocity(
      Math.cos(angle) * COMBAT.ENEMY_KNOCKBACK,
      Math.sin(angle) * COMBAT.ENEMY_KNOCKBACK,
    );
    this.setTint(0xff5555);
    this.scene.time.delayedCall(90, () => {
      if (!this.dying) this.clearTint();
    });

    if (this.hp <= 0) this.die();
  }

  isDead(): boolean {
    return this.dying;
  }

  private refreshBar(): void {
    const y = this.y - this.displayHeight / 2 - 18;
    this.barBg.setPosition(this.x, y);
    this.barFill.setPosition(this.x - this.barW / 2, y);
    this.barFill.width = this.barW * (this.hp / this.def.hp);
  }

  private die(): void {
    this.dying = true;
    (this.body as Phaser.Physics.Arcade.Body).stop();
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      duration: 350,
      onComplete: () => {
        this.onDeath?.();
        this.destroy();
      },
    });
  }

  /** Tear down the health-bar rectangles whenever the enemy is destroyed
   * (death, or the group being cleared on room change). */
  override destroy(fromScene?: boolean): void {
    this.barBg?.destroy();
    this.barFill?.destroy();
    this.hitboxDebug?.destroy();
    super.destroy(fromScene);
  }
}
