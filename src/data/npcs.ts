import type { MissionId, ScreenId } from '../types';

export interface NpcPlacement {
  character: string;
  /** The mission this NPC gives; omitted for non-givers like Sid. */
  mission?: MissionId;
  screen: ScreenId;
  x: number;
  y: number;
  /** Mirror the sprite horizontally (art faces right natively) so it looks left. */
  flip?: boolean;
}

/**
 * The five mission givers all live in the Settlement (C2). Sid (the roaming
 * clue-giver sloth) is present at the Lake (A2), Mountains (B1) and Beach (D4)
 * — find him in any of them; his clue is the same wherever you meet him.
 * Positions avoid C2's placeholder solid blocks and leave a walkable path.
 */
export const NPCS: NpcPlacement[] = [
  // Each giver stands in the open ground IN FRONT of a hut (positions are feet
  // points). Because a sprite extends upward from its feet, feet are placed well
  // below/beside each hut footprint so the character never covers the roof.
  { character: 'Sha', mission: 'FIRE', screen: 'C2', x: 480, y: 360 }, // in front of top-left hut
  { character: 'Amma', mission: 'FOOD', screen: 'C2', x: 1500, y: 360 }, // in front of top-right hut
  { character: 'Tuk', mission: 'SPEARS', screen: 'C2', x: 650, y: 600 }, // right of mid-left hut
  { character: 'Korr', mission: 'HUNT', screen: 'C2', x: 1330, y: 660 }, // left of mid-right hut
  { character: 'Ko', mission: 'SHELTER', screen: 'C2', x: 800, y: 860 }, // lower-middle green
  { character: 'Sid', screen: 'A2', x: 1415, y: 399 },
  { character: 'Sid', screen: 'B1', x: 960, y: 320 },
  { character: 'Sid', screen: 'D4', x: 1300, y: 340, flip: true },
];

export const npcsForScreen = (id: ScreenId): NpcPlacement[] => NPCS.filter((n) => n.screen === id);
