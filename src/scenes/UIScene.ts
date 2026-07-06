import Phaser from 'phaser';
import { heartKey } from '../config/assetManifest';
import { MISSION_ORDER, MISSIONS } from '../data/missions';
import { ITEM_TEXTURE } from '../data/items';
import { gameState } from '../state/GameState';
import { debug, debugEvents } from '../debug/debugState';
import type { ItemId, MissionId, MissionStatus, ResourceId } from '../types';

/**
 * Parallel overlay scene (Tech Spec §9) that renders the hearts HUD and
 * inventory. It owns no game logic — it just reflects GameState and updates on
 * its change events. The mission-status line is debug-only; when debug mode is
 * off the whole HUD shifts up toward the top (nothing above it any more).
 */
/** HUD heart size + spacing (the real heart art is ~320×266, so it's scaled down). */
const HEART_H = 52;
const HEART_W = 62;
const HEART_GAP = 10;

/** Inventory items shown in the HUD (each has a real icon), left to right. */
const INV_ITEMS: ItemId[] = ['stick', 'stone', 'berry'];
const ICON_H = 44;

/** Top y of the hearts row — lower in debug mode (room for the tile/exits line). */
const HEARTS_Y_DEBUG = 100;
const HEARTS_Y_PLAIN = 24;

export class UIScene extends Phaser.Scene {
  private hearts: Phaser.GameObjects.Image[] = [];
  private invIcons: Partial<Record<ItemId, Phaser.GameObjects.Image>> = {};
  private invCounts: Partial<Record<ItemId, Phaser.GameObjects.Text>> = {};
  private missionText!: Phaser.GameObjects.Text;
  private invY = 0;

  constructor() {
    super('UI');
  }

  create(): void {
    this.hearts = []; // reset — Phaser reuses the scene instance across restarts
    this.invIcons = {};
    this.invCounts = {};
    // 5 hearts, quarter-heart granularity (1 heart = 2 HP).
    for (let i = 0; i < 5; i++) {
      this.hearts.push(
        this.add
          .image(24 + i * (HEART_W + HEART_GAP), 0, heartKey(4))
          .setOrigin(0, 0)
          .setDisplaySize(HEART_W, HEART_H),
      );
    }

    // Inventory: a small item icon + count each, hidden until revealed.
    for (const it of INV_ITEMS) {
      const icon = this.add.image(0, 0, ITEM_TEXTURE[it]).setOrigin(0, 0.5).setVisible(false);
      icon.setScale(ICON_H / icon.height);
      this.invIcons[it] = icon;
      this.invCounts[it] = this.add
        .text(0, 0, '', { fontFamily: 'monospace', fontSize: '32px', color: '#ffffff' })
        .setOrigin(0, 0.5)
        .setVisible(false);
    }

    // Mission status is a debug-only line (spec HUD is hearts + items only).
    this.missionText = this.add.text(24, 0, '', {
      fontFamily: 'monospace',
      fontSize: '32px',
      color: '#9fd0ff',
    });

    this.applyDebugLayout(debug.overlays);
    this.refreshHealth(gameState.hp);
    this.refreshMissions(gameState.missions);

    gameState.on('health', this.refreshHealth, this);
    gameState.on('inventory', this.layoutInventory, this);
    gameState.on('missions', this.onMissions, this);
    debugEvents.on('toggle', this.applyDebugLayout, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      gameState.off('health', this.refreshHealth, this);
      gameState.off('inventory', this.layoutInventory, this);
      gameState.off('missions', this.onMissions, this);
      debugEvents.off('toggle', this.applyDebugLayout, this);
    });
  }

  /** Position the HUD for the current debug state (up when off) + show/hide the
   * mission line, then re-flow the inventory beneath the hearts. */
  private applyDebugLayout(on: boolean): void {
    const heartsY = on ? HEARTS_Y_DEBUG : HEARTS_Y_PLAIN;
    this.hearts.forEach((h, i) => h.setPosition(24 + i * (HEART_W + HEART_GAP), heartsY));
    this.invY = heartsY + HEART_H + 34; // inventory row centre, just below the hearts
    this.missionText.setVisible(on).setPosition(24, this.invY + 40);
    this.layoutInventory();
  }

  /** Missions changed: update the tracker and re-check inventory reveals (a newly
   * started mission can reveal an item before Larry has picked any up). */
  private onMissions(missions: Record<MissionId, MissionStatus>): void {
    this.refreshMissions(missions);
    this.layoutInventory();
  }

  private refreshMissions(missions: Record<MissionId, MissionStatus>): void {
    const mark = (s: MissionStatus) => (s === 'complete' ? '✓' : s === 'active' ? '…' : '·');
    this.missionText.setText(MISSION_ORDER.map((m) => `${m[0]}${mark(missions[m])}`).join(' '));
  }

  /**
   * Lay out the inventory row: an item appears only once it's relevant — either
   * Larry is holding some, or a mission that needs it has started (or finished).
   * Visible items pack left-to-right so the row has no gaps.
   */
  private layoutInventory(): void {
    let x = 24;
    for (const it of INV_ITEMS) {
      const icon = this.invIcons[it];
      const count = this.invCounts[it];
      if (!icon || !count) continue;
      if (!this.isRevealed(it)) {
        icon.setVisible(false);
        count.setVisible(false);
        continue;
      }
      icon.setVisible(true).setPosition(x, this.invY);
      count
        .setVisible(true)
        .setText(`${gameState.inventory[it]}`)
        .setPosition(x + icon.displayWidth + 8, this.invY);
      x += icon.displayWidth + 8 + count.width + 40;
    }
  }

  /** Reveal an item once it's held, or a mission requiring it has been started. */
  private isRevealed(item: ItemId): boolean {
    if (gameState.inventory[item] > 0) return true;
    return Object.values(MISSIONS).some(
      (def) => def.requires?.[item as ResourceId] != null && gameState.missions[def.id] !== 'not-started',
    );
  }

  private refreshHealth(hp: number): void {
    const totalQuarters = Math.round(hp * 2); // 1 HP = 2 quarters
    for (let i = 0; i < this.hearts.length; i++) {
      const q = Phaser.Math.Clamp(totalQuarters - i * 4, 0, 4);
      // Re-apply the display size: the per-state heart PNGs differ slightly in
      // native width, so setTexture alone would jitter their on-screen size.
      this.hearts[i].setTexture(heartKey(q)).setDisplaySize(HEART_W, HEART_H);
    }
  }
}
