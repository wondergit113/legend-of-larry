import { gameState, type GameSaveState } from '../state/GameState';
import type { ScreenId } from '../types';

const KEY = 'larry-save-v1';

/** A save file: the persistent game state plus where Larry was standing. */
export interface SaveFile extends GameSaveState {
  screen: ScreenId;
  px: number;
  py: number;
}

/**
 * localStorage persistence (Tech Spec §8): a single JSON blob, autosaved on
 * mission-state changes and screen transitions, so a player can resume on
 * revisit. All access is wrapped — a disabled/quota-full localStorage just
 * means no save, never a crash.
 */
export const SaveSystem = {
  save(screen: ScreenId, px: number, py: number): void {
    try {
      const data: SaveFile = { ...gameState.toSave(), screen, px, py };
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* storage unavailable — skip */
    }
  },

  load(): SaveFile | null {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? (JSON.parse(raw) as SaveFile) : null;
    } catch {
      return null;
    }
  },

  has(): boolean {
    try {
      return localStorage.getItem(KEY) !== null;
    } catch {
      return false;
    }
  },

  clear(): void {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  },
};
