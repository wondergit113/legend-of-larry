import Phaser from 'phaser';
import { PLAYER, COMBAT } from '../config/gameConfig';
import { PLACEHOLDER, ANIM } from '../config/assetManifest';
import { debug, FAST_MOVE_MULT } from '../debug/debugState';
import type { InputManager } from '../input/InputManager';
import type { Direction } from '../types';

/**
 * Larry. Arcade-physics sprite with 8-directional movement, 4-directional
 * facing, and a feet-AABB collision body (a small box at the sprite's base so
 * collisions read off the feet, not the whole sprite).
 *
 * Combat state lives here too: an attack cooldown, post-hit invulnerability
 * (with a blink), and a brief knockback window during which input is ignored.
 */
export class Player extends Phaser.Physics.Arcade.Sprite {
  facing: Direction = 'down';
  /** Movement multiplier (e.g. 0.5 while wading). Set by the scene each frame. */
  speedScale = 1;
  private attackReadyAt = 0;
  private invulnUntil = 0;
  private knockbackUntil = 0;
  /** True while a punch/spear animation is playing; it owns the sprite until done. */
  private attacking = false;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, PLACEHOLDER.PLAYER);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    // Every Larry sheet shares a uniform FRAME_W×FRAME_H cell with the body
    // normalised to BODY_PX and feet at bottom-centre, so one fixed scale and one
    // feet-AABB work for all animations. Feet origin => (x, y) is the feet point.
    const scale = PLAYER.HEIGHT / PLAYER.BODY_PX;
    this.setScale(scale);
    this.setOrigin(0.5, 1);
    const feetW = PLAYER.FEET_WORLD_W / scale;
    const feetH = PLAYER.FEET_WORLD_H / scale;
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(feetW, feetH);
    body.setOffset((PLAYER.FRAME_W - feetW) / 2, PLAYER.FRAME_H - feetH);
    body.setCollideWorldBounds(true);

    // An attack animation releases its hold on the sprite when it finishes.
    this.on(Phaser.Animations.Events.ANIMATION_COMPLETE, (anim: Phaser.Animations.Animation) => {
      if (anim.key === ANIM.PUNCH || anim.key === ANIM.SPEAR) this.attacking = false;
    });
    this.play(ANIM.IDLE);
  }

  /** Reposition and re-enable the body (used on room load/respawn). */
  place(x: number, y: number): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.enable = true;
    body.reset(x, y);
  }

  update(input: InputManager): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    // While knocked back, let physics carry Larry — ignore input briefly.
    if (this.scene.time.now < this.knockbackUntil) return;

    const { x, y } = input.axis();
    const moving = x !== 0 || y !== 0;
    const v = new Phaser.Math.Vector2(x, y);
    if (moving) {
      const mult = debug.fastMove ? FAST_MOVE_MULT : 1;
      v.normalize().scale(PLAYER.SPEED * this.speedScale * mult);
      this.updateFacing(x, y);
    }
    body.setVelocity(v.x, v.y);
    this.updateAnim(moving);
  }

  /** Play walk/idle to match movement; face left/right. Attack anims take priority. */
  private updateAnim(moving: boolean): void {
    this.applyFlip();
    if (this.attacking) return; // punch/spear owns the sprite until it completes
    this.play(moving ? ANIM.WALK : ANIM.IDLE, true);
  }

  /** Mirror horizontally to face left; the art faces right natively. */
  private applyFlip(): void {
    if (this.facing === 'left') this.setFlipX(true);
    else if (this.facing === 'right') this.setFlipX(false);
  }

  /** Stop dead and drop to idle — used when a dialogue/cutscene takes over so
   * Larry doesn't keep looping the walk cycle (or coast) while frozen. */
  freeze(): void {
    (this.body as Phaser.Physics.Arcade.Body).stop();
    if (!this.attacking) this.play(ANIM.IDLE, true);
  }

  /** Play the punch or spear swing once, oriented to Larry's facing. */
  playAttackAnim(hasSpear: boolean): void {
    this.attacking = true;
    this.applyFlip();
    this.play(hasSpear ? ANIM.SPEAR : ANIM.PUNCH, true);
  }

  // --- Combat ----------------------------------------------------------------

  canAttack(time: number): boolean {
    return time >= this.attackReadyAt && time >= this.knockbackUntil;
  }

  startAttackCooldown(time: number): void {
    this.attackReadyAt = time + COMBAT.ATTACK_COOLDOWN_MS;
  }

  isInvulnerable(time: number): boolean {
    return time < this.invulnUntil;
  }

  /** Begin post-hit invulnerability with a blink. */
  takeHit(time: number): void {
    this.invulnUntil = time + COMBAT.INVULN_MS;
    this.scene.tweens.add({
      targets: this,
      alpha: 0.3,
      duration: 90,
      yoyo: true,
      repeat: Math.floor(COMBAT.INVULN_MS / 180),
      onComplete: () => this.setAlpha(1),
    });
  }

  /** Shove Larry away from (fromX, fromY) and lock input for the knockback. */
  applyKnockback(fromX: number, fromY: number, time: number): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    const angle = Phaser.Math.Angle.Between(fromX, fromY, this.x, this.y);
    body.setVelocity(
      Math.cos(angle) * COMBAT.PLAYER_KNOCKBACK,
      Math.sin(angle) * COMBAT.PLAYER_KNOCKBACK,
    );
    this.knockbackUntil = time + 160;
  }

  /** Snap facing to a cardinal; horizontal input wins ties for a stable read. */
  private updateFacing(x: number, y: number): void {
    if (x !== 0) this.facing = x < 0 ? 'left' : 'right';
    else if (y !== 0) this.facing = y < 0 ? 'up' : 'down';
  }
}
