/** Shared types for the game. Schemas here are data-driven by design. */

export type Col = 'A' | 'B' | 'C' | 'D';
export type Row = 1 | 2 | 3 | 4;
export type ScreenId = `${Col}${Row}`;

export type Direction = 'up' | 'down' | 'left' | 'right';

// Biome names match the Map page's "Region / biome" column verbatim.
export type Biome =
  | 'settlement'
  | 'lake'
  | 'river'
  | 'mountains'
  | 'beach'
  | 'forest'
  | 'plains'
  | 'cave';

/** A simple axis-aligned rectangle in internal pixels. */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * One room of the 4×4 grid. `exits` map a direction to the neighbouring screen,
 * or null for a blocked (solid) edge. `solids` stand in for the eventual tilemap
 * collision layer.
 */
export interface ScreenDef {
  id: ScreenId;
  biome: Biome;
  /** Asset key for the background (resolved through the manifest). */
  background: string;
  /**
   * Directions with an allowed exit (Map page's "Allowed exits", mapped
   * N→up, S→down, E→right, W→left). Edges absent here are solid. The actual
   * neighbour screen is computed from the grid — see world/grid.ts.
   */
  exits: Direction[];
  solids: Rect[];
  /** Cave-mouth trigger zone (walk into it to enter the cave). Only A1 has a
   * functional cave (the saber-tooth scene); other cave art is decorative. */
  cave?: Rect;
}

// --- Forward-looking schemas (not yet used by the M0/M1 scaffold) -------------

export type MissionId = 'FIRE' | 'FOOD' | 'SPEARS' | 'SHELTER' | 'HUNT';

export type MissionStatus = 'not-started' | 'active' | 'complete';

export interface MissionDef {
  id: MissionId;
  giver: string;
  giverScreen: ScreenId;
  /** Inventory items required to complete (consumed on completion). */
  requires?: Partial<Record<ResourceId, number>>;
  /** Items granted on completion (e.g. SPEARS → spears, HUNT → wool). */
  grants?: Partial<Record<ResourceId, number>>;
  /** Prerequisite mission that must be complete first (SHELTER ← HUNT). */
  blockedBy?: MissionId;
}

/** The per-giver dialogue states from the Characters catalogue. */
export type DialogueState =
  | 'assign'
  | 'progress'
  | 'complete'
  | 'lesson'
  | 'suggest'
  | 'alldone'
  | 'intro'
  | 'clue'
  | 'endgame';

export interface DialogueLine {
  id: string;
  character: string;
  mission: MissionId | null;
  state: DialogueState;
  /** For `suggest` lines, the mission being pointed to. */
  suggests?: MissionId;
  /** Engine hook (e.g. `transport_to_endgame`, `restart_game`). */
  action?: string;
  /** A single bubble (string) or a multi-bubble sequence (string[]). */
  text: string | string[];
}

export type ItemId = 'stick' | 'stone' | 'berry' | 'fish';

/** Everything tracked in the inventory (gatherable items + crafted/earned goods). */
export type ResourceId = ItemId | 'spear' | 'wool';

export interface ItemDef {
  id: ItemId;
  screen: ScreenId;
  /** Total the player must gather across visits (10 sticks, 8 stones, 10 berries). */
  total: number;
  /** Randomised quantity spawned per visit, inclusive [min, max]. */
  perVisit: [min: number, max: number];
  respawnOnReentry: true;
}
