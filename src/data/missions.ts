import type { MissionDef, MissionId } from '../types';

/**
 * Mission definitions (Tech Spec §11 + Characters "Missions at a glance").
 * `requires` are inventory items consumed on completion; `grants` are produced.
 * Note the stick/stone totals are split across FIRE and SPEARS (5+3 and 5+5 →
 * 10 sticks, 8 stones overall). HUNT has no item requirement — it completes via
 * combat (M6) — and SHELTER is gated on HUNT and needs the wool it grants.
 */
export const MISSIONS: Record<MissionId, MissionDef> = {
  FIRE: { id: 'FIRE', giver: 'Sha', giverScreen: 'C2', requires: { stick: 5, stone: 3 } },
  FOOD: { id: 'FOOD', giver: 'Amma', giverScreen: 'C2', requires: { berry: 10 } },
  SPEARS: {
    id: 'SPEARS',
    giver: 'Tuk',
    giverScreen: 'C2',
    requires: { stick: 5, stone: 5 },
    grants: { spear: 5 },
  },
  SHELTER: {
    id: 'SHELTER',
    giver: 'Ko',
    giverScreen: 'C2',
    requires: { wool: 1 },
    blockedBy: 'HUNT',
  },
  HUNT: { id: 'HUNT', giver: 'Korr', giverScreen: 'C2', grants: { wool: 1 } },
};

/** Canonical mission order (used for "suggest a remaining mission"). */
export const MISSION_ORDER: MissionId[] = ['FIRE', 'FOOD', 'SPEARS', 'HUNT', 'SHELTER'];
