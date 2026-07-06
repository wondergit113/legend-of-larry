import Phaser from 'phaser';
import { COMBAT, SURVIVAL, PLAYER } from '../config/gameConfig';
import { gameState } from '../state/GameState';
import { Enemy } from '../entities/Enemy';
import { sfx } from '../audio/Sfx';
import { debug } from '../debug/debugState';
import type { Player } from '../entities/Player';

/**
 * Shared combat helpers used by both the in-world Overworld (mammoth + fish) and
 * the dedicated CombatScene (saber-tooth), so attacking, taking damage, and
 * dying behave identically in each.
 */

export interface AttackTargets {
  enemies?: Phaser.Physics.Arcade.Group;
  /** Fish caught by the same swing (Tech Spec §4): a hit fish heals 1 heart. */
  fish?: Phaser.GameObjects.Group;
}

/** Swing in the facing direction: spear if Larry has one (longer + 10 HP). */
export function performAttack(
  scene: Phaser.Scene,
  player: Player,
  time: number,
  targets: AttackTargets,
): void {
  if (!player.canAttack(time)) return;
  player.startAttackCooldown(time);

  const hasSpear = gameState.inventory.spear > 0;
  player.playAttackAnim(hasSpear);
  const dmg = hasSpear ? COMBAT.SPEAR_DMG : COMBAT.PUNCH_DMG;
  const reach = hasSpear ? COMBAT.SPEAR_REACH : COMBAT.PUNCH_REACH;

  const { x, y } = attackPoint(player, reach);
  const size = reach + 10;
  const rect = new Phaser.Geom.Rectangle(x - size / 2, y - size / 2, size, size);

  // Hitbox overlay — a debug aid only (Larry's punch/spear animation is the real
  // feedback). Follows debug mode (toggle with `).
  if (debug.overlays) {
    const swing = scene.add
      .rectangle(x, y, size, size, hasSpear ? 0xffe08a : 0xffffff, 0.35)
      .setDepth(6);
    scene.time.delayedCall(90, () => swing.destroy());
  }

  for (const obj of targets.enemies?.getChildren() ?? []) {
    const e = obj as Enemy;
    if (e.active && !e.isDead() && Phaser.Geom.Intersects.RectangleToRectangle(rect, e.getBounds())) {
      e.takeDamage(dmg, player.x, player.y);
      sfx.hit();
    }
  }

  for (const obj of targets.fish?.getChildren() ?? []) {
    const f = obj as Phaser.GameObjects.Image;
    if (f.active && Phaser.Geom.Intersects.RectangleToRectangle(rect, f.getBounds())) {
      gameState.heal(SURVIVAL.FISH_HEAL_HP);
      sfx.fishCatch();
      floatingHeal(scene, f.x, f.y);
      scene.tweens.killTweensOf(f); // stop its swim tween before removing it
      f.destroy();
    }
  }
}

/** A small "+1♥" that drifts up and fades when a fish is caught. */
function floatingHeal(scene: Phaser.Scene, x: number, y: number): void {
  const t = scene.add
    .text(x, y - 24, '+1♥', { fontFamily: 'monospace', fontSize: '32px', color: '#9fff9f' })
    .setOrigin(0.5)
    .setDepth(8);
  scene.tweens.add({ targets: t, y: y - 88, alpha: 0, duration: 700, onComplete: () => t.destroy() });
}

/** Apply enemy→Larry contact damage (respecting i-frames); true if it landed. */
export function applyContactDamage(player: Player, enemy: Enemy, time: number): boolean {
  if (player.isInvulnerable(time) || enemy.isDead()) return false;
  gameState.damage(enemy.def.contactDamage);
  player.takeHit(time);
  player.applyKnockback(enemy.x, enemy.y, time);
  sfx.damage();
  return true;
}

function attackPoint(player: Player, reach: number): { x: number; y: number } {
  // Larry's (x, y) is his FEET (origin bottom-centre), so aim from chest height
  // — roughly mid-body — instead of the ground, or hits read too low.
  const cx = player.x;
  const cy = player.y - PLAYER.HEIGHT * 0.5;
  switch (player.facing) {
    case 'up':
      return { x: cx, y: cy - reach };
    case 'down':
      return { x: cx, y: cy + reach };
    case 'left':
      return { x: cx - reach, y: cy };
    case 'right':
      return { x: cx + reach, y: cy };
  }
}
