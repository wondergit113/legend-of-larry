import type { ItemDef, ItemId, ScreenId } from '../types';
import { PLACEHOLDER } from '../config/assetManifest';

/**
 * Gatherable item definitions (Tech Spec §7 + Map). Each item lives on one
 * screen, spawns a randomised *partial* quantity per visit, and respawns on
 * re-entry — so the player leaves and returns to accumulate the totals needed
 * by missions (10 sticks, 8 stones, 10 berries). `total` is the mission
 * requirement, not a spawn cap.
 *
 * Fish are intentionally absent here: they aren't auto-collected — Larry must
 * attack them in a wade zone (handled in the combat/survival milestones).
 */
export const ITEMS: ItemDef[] = [
  // Sticks — primary at B3, plus scattered elsewhere (avoid wade zones on D4).
  { id: 'stick', screen: 'B3', total: 10, perVisit: [3, 4], respawnOnReentry: true },
  { id: 'stick', screen: 'D2', total: 10, perVisit: [2, 3], respawnOnReentry: true },
  { id: 'stick', screen: 'D1', total: 10, perVisit: [2, 3], respawnOnReentry: true },
  { id: 'stick', screen: 'D4', total: 10, perVisit: [2, 3], respawnOnReentry: true },
  // Stones — primary at D3, plus A1, B1, D4.
  { id: 'stone', screen: 'D3', total: 8, perVisit: [3, 4], respawnOnReentry: true },
  { id: 'stone', screen: 'A1', total: 8, perVisit: [2, 3], respawnOnReentry: true },
  { id: 'stone', screen: 'B1', total: 8, perVisit: [2, 3], respawnOnReentry: true },
  { id: 'stone', screen: 'D4', total: 8, perVisit: [2, 3], respawnOnReentry: true },
  // Berries — primary at C1, plus C3, B4.
  { id: 'berry', screen: 'C1', total: 10, perVisit: [3, 4], respawnOnReentry: true },
  { id: 'berry', screen: 'C3', total: 10, perVisit: [2, 3], respawnOnReentry: true },
  { id: 'berry', screen: 'B4', total: 10, perVisit: [2, 3], respawnOnReentry: true },
];

/** All gatherable definitions on a screen (a screen can host more than one). */
export function itemsForScreen(id: ScreenId): ItemDef[] {
  return ITEMS.filter((i) => i.screen === id);
}

export const ITEM_TEXTURE: Record<ItemId, string> = {
  stick: PLACEHOLDER.ITEM_STICK,
  stone: PLACEHOLDER.ITEM_STONE,
  berry: PLACEHOLDER.ITEM_BERRY,
  fish: PLACEHOLDER.ITEM_FISH,
};

/**
 * On-screen height (px) for each item's world sprite. The real icon art is
 * authored much larger, so world pickups are scaled to these heights (aspect
 * preserved) to read as small gatherables next to Larry (~150px tall).
 */
export const ITEM_DISPLAY_H: Record<ItemId, number> = {
  stick: 60,
  stone: 44,
  berry: 48,
  fish: 42,
};
