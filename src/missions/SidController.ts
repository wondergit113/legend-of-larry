import { DialogueRegistry } from '../dialogue/DialogueRegistry';
import { MISSION_ORDER } from '../data/missions';
import { gameState } from '../state/GameState';
import type { Conversation } from './MissionController';
import type { MissionId } from '../types';

/**
 * Sid the sloth — the roaming clue-giver. First meeting plays his intro; after
 * that he gives a clue for the most-recently-started (still-active) mission, the
 * same wherever you meet him. When everything's done he just greets you (the
 * endgame auto-transport via SID_FINAL_CLUE lands in M8).
 */
export function talkToSid(): Conversation {
  const speaker = 'Sid';

  if (!gameState.sidIntroSeen) {
    gameState.sidIntroSeen = true;
    return { speaker, bubbles: introBubbles() };
  }

  if (gameState.allMissionsComplete()) {
    return { speaker, bubbles: bubblesById('SID_ALLDONE') };
  }

  const mission = clueMission();
  if (mission) return { speaker, bubbles: bubblesById(`SID_CLUE_${mission}`) };

  // Nothing started yet — nudge them back to the tribe.
  return { speaker, bubbles: bubblesById('SID_INTRO_3') };
}

/** The mission Sid should hint at: the most-recently-started one still active. */
function clueMission(): MissionId | null {
  const focus = gameState.focusMission;
  if (focus && gameState.missions[focus] === 'active') return focus;
  const active = MISSION_ORDER.filter((m) => gameState.missions[m] === 'active');
  return active.length ? active[active.length - 1] : null;
}

function introBubbles(): string[] {
  return ['SID_INTRO_1', 'SID_INTRO_2', 'SID_INTRO_3'].flatMap(bubblesById);
}

function bubblesById(id: string): string[] {
  const line = DialogueRegistry.byId(id);
  return line ? DialogueRegistry.bubbles(line) : ['...'];
}
