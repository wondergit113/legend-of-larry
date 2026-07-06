import type { ScreenDef, ScreenId } from '../types';
import { SCREENS } from '../data/screens';

/**
 * Lookup layer over screen data. Keeps scenes from importing the raw data map
 * directly, so the backing store (TS map now, JSON/Tiled later) can change
 * without touching scene code.
 */
export class ScreenRegistry {
  static get(id: ScreenId): ScreenDef {
    const def = SCREENS[id];
    if (!def) throw new Error(`Unknown screen: ${id}`);
    return def;
  }

  static has(id: string): boolean {
    return id in SCREENS;
  }
}
