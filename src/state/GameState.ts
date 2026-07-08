import Phaser from 'phaser';
import { PLAYER, SURVIVAL } from '../config/gameConfig';
import { MISSIONS, MISSION_ORDER } from '../data/missions';
import { debug, FAST_HUNGER_MS } from '../debug/debugState';
import { sfx } from '../audio/Sfx';
import type { MissionId, MissionStatus, ResourceId } from '../types';

export type Inventory = Record<ResourceId, number>;

/** The persistent slice of game state (everything but transient timers). */
export interface GameSaveState {
  missions: Record<MissionId, MissionStatus>;
  focusMission: MissionId | null;
  sidIntroSeen: boolean;
  saberToothDefeated: boolean;
  mammothDefeated: boolean;
  huntLessonShown: boolean;
  inventory: Inventory;
  hp: number;
}

const freshMissions = (): Record<MissionId, MissionStatus> => ({
  FIRE: 'not-started',
  FOOD: 'not-started',
  SPEARS: 'not-started',
  SHELTER: 'not-started',
  HUNT: 'not-started',
});

/**
 * Central mutable game state (inventory + health). A module-level singleton so
 * any scene can read/mutate it; emits events so the UI can react without polling.
 * Save/load to localStorage hooks onto this in M7.
 *
 * Events: 'inventory' (inv) · 'health' (hp, maxHp).
 */
class GameState extends Phaser.Events.EventEmitter {
  readonly inventory: Inventory = {
    stick: 0,
    stone: 0,
    berry: 0,
    fish: 0,
    spear: 0,
    wool: 0,
  };

  hp: number = PLAYER.MAX_HP;
  readonly maxHp: number = PLAYER.MAX_HP;

  readonly missions: Record<MissionId, MissionStatus> = freshMissions();
  /** Most recently *interacted* active mission — drives Sid's clue. Updated when
   * you start or talk to a giver about an active mission. */
  focusMission: MissionId | null = null;
  /** Whether Sid's first-meeting intro has played. */
  sidIntroSeen = false;

  // HUNT combat progress (Korr's two-step hunt).
  saberToothDefeated = false;
  mammothDefeated = false;
  /** Korr's lesson plays on the next talk after the mammoth (completed in-world). */
  huntLessonShown = false;

  addItem(id: ResourceId, n = 1): void {
    this.inventory[id] = Math.max(0, this.inventory[id] + n);
    this.emit('inventory', this.inventory);
  }

  // --- Missions --------------------------------------------------------------

  startMission(id: MissionId): void {
    if (this.missions[id] !== 'not-started') return;
    this.missions[id] = 'active';
    this.focusMission = id;
    this.emit('missions', this.missions);
  }

  /** Mark a mission as the current focus (the one Sid hints at). */
  focusOn(id: MissionId): void {
    if (this.missions[id] === 'active') this.focusMission = id;
  }

  completeMission(id: MissionId): void {
    this.missions[id] = 'complete';
    sfx.missionComplete();
    this.emit('missions', this.missions);
  }

  isComplete(id: MissionId): boolean {
    return this.missions[id] === 'complete';
  }

  /** Dev-tools: force a mission complete, applying grants and HUNT's beast flags. */
  debugComplete(id: MissionId): void {
    if (id === 'HUNT') {
      this.saberToothDefeated = true;
      this.mammothDefeated = true;
    }
    const grants = MISSIONS[id].grants;
    if (grants) for (const [res, qty] of Object.entries(grants)) this.addItem(res as ResourceId, qty ?? 0);
    this.missions[id] = 'complete';
    this.huntLessonShown = true;
    if (this.focusMission === id) this.focusMission = null;
    this.emit('missions', this.missions);
  }

  /** Dev/demo: force-complete every mission (applies grants + beast flags). The
   * Overworld's "all complete → endgame" check then rolls the ending. */
  debugCompleteAll(): void {
    for (const id of MISSION_ORDER) this.debugComplete(id);
  }

  /** Complete HUNT once both beasts are down (in either order), if it's started. */
  checkHuntComplete(): void {
    if (this.missions.HUNT === 'active' && this.saberToothDefeated && this.mammothDefeated) {
      this.completeMission('HUNT');
      if (this.focusMission === 'HUNT') this.focusMission = null;
    }
  }

  allMissionsComplete(): boolean {
    return MISSION_ORDER.every((id) => this.missions[id] === 'complete');
  }

  /** Set HP in HP units (clamped, 0.5 resolution for quarter-hearts). */
  setHp(value: number): void {
    this.hp = Phaser.Math.Clamp(value, 0, this.maxHp);
    this.emit('health', this.hp, this.maxHp);
  }

  damage(hp: number): void {
    this.setHp(this.hp - hp);
  }

  heal(hp: number): void {
    this.setHp(this.hp + hp);
  }

  // --- Hunger ----------------------------------------------------------------

  private hungerAccumMs = 0;

  /** Advance the hunger timer; drains ¼ heart per interval until FOOD is done. */
  tickHunger(deltaMs: number): void {
    if (this.missions.FOOD === 'complete') return; // hunger stops after the Food challenge
    const interval = debug.fastHunger ? FAST_HUNGER_MS : SURVIVAL.HUNGER_INTERVAL_MS;
    this.hungerAccumMs += deltaMs;
    while (this.hungerAccumMs >= interval) {
      this.hungerAccumMs -= interval;
      this.setHp(this.hp - SURVIVAL.HUNGER_DRAIN_HP);
    }
  }

  // --- Persistence -----------------------------------------------------------

  toSave(): GameSaveState {
    return {
      missions: { ...this.missions },
      focusMission: this.focusMission,
      sidIntroSeen: this.sidIntroSeen,
      saberToothDefeated: this.saberToothDefeated,
      mammothDefeated: this.mammothDefeated,
      huntLessonShown: this.huntLessonShown,
      inventory: { ...this.inventory },
      hp: this.hp,
    };
  }

  loadSave(s: GameSaveState): void {
    Object.assign(this.missions, s.missions);
    this.focusMission = s.focusMission;
    this.sidIntroSeen = s.sidIntroSeen;
    this.saberToothDefeated = s.saberToothDefeated;
    this.mammothDefeated = s.mammothDefeated;
    this.huntLessonShown = s.huntLessonShown;
    Object.assign(this.inventory, s.inventory);
    this.hp = s.hp;
    this.hungerAccumMs = 0;
    this.emit('missions', this.missions);
    this.emit('inventory', this.inventory);
    this.emit('health', this.hp, this.maxHp);
  }

  /** Reset to a fresh run (used by nomadic restart later). */
  reset(): void {
    for (const k of Object.keys(this.inventory) as ResourceId[]) this.inventory[k] = 0;
    Object.assign(this.missions, freshMissions());
    this.focusMission = null;
    this.sidIntroSeen = false;
    this.saberToothDefeated = false;
    this.mammothDefeated = false;
    this.huntLessonShown = false;
    this.hungerAccumMs = 0;
    this.hp = this.maxHp;
    this.emit('inventory', this.inventory);
    this.emit('missions', this.missions);
    this.emit('health', this.hp, this.maxHp);
  }
}

export const gameState = new GameState();
