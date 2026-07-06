import { MISSIONS, MISSION_ORDER } from '../data/missions';
import { DialogueRegistry } from '../dialogue/DialogueRegistry';
import { gameState } from '../state/GameState';
import type { MissionDef, MissionId, ResourceId } from '../types';

export interface Conversation {
  speaker: string;
  bubbles: string[];
}

/**
 * Drives a conversation with a mission giver and applies the resulting state
 * changes (start mission, consume items, grant rewards, mark complete). Returns
 * the bubbles to show. Pure mission/dialogue logic — no Phaser here.
 *
 * Flow per giver (Characters catalogue states):
 *   not-started -> ASSIGN (and the mission starts)
 *   active      -> COMPLETE+LESSON if requirements met (consume/grant), else PROGRESS
 *   complete    -> SUGGEST a remaining mission, or ALLDONE
 */
export function talkToGiver(missionId: MissionId): Conversation {
  const def = MISSIONS[missionId];
  const speaker = def.giver;
  const status = gameState.missions[missionId];

  if (status === 'not-started') {
    gameState.startMission(missionId);
    return { speaker, bubbles: bubblesFor(speaker, 'assign') };
  }

  if (status === 'active') {
    gameState.focusOn(missionId); // talking about an active mission focuses Sid's clue
    if (missionId === 'HUNT') return huntStage(speaker);
    if (requirementsMet(def)) {
      consume(def.requires);
      grant(def.grants);
      gameState.completeMission(missionId);
      // FOOD ends in a cooked meal, which restores Larry's hearts (Design §3).
      if (missionId === 'FOOD') gameState.setHp(gameState.maxHp);
      return {
        speaker,
        bubbles: [...bubblesFor(speaker, 'complete'), ...bubblesFor(speaker, 'lesson')],
      };
    }
    return { speaker, bubbles: [progressText(def)] };
  }

  // complete: HUNT finishes in the world (mammoth), so give Korr's lesson on the
  // next talk; then fall through to suggest/alldone like everyone else.
  if (missionId === 'HUNT' && !gameState.huntLessonShown) {
    gameState.huntLessonShown = true;
    return { speaker, bubbles: bubblesFor(speaker, 'lesson') };
  }
  if (gameState.allMissionsComplete()) {
    return { speaker, bubbles: bubblesFor(speaker, 'alldone') };
  }
  const target =
    MISSION_ORDER.find((m) => m !== missionId && !gameState.isComplete(m)) ??
    MISSION_ORDER.find((m) => !gameState.isComplete(m));
  const suggest = target && DialogueRegistry.find(speaker, 'suggest', target);
  return {
    speaker,
    bubbles: suggest ? DialogueRegistry.bubbles(suggest) : bubblesFor(speaker, 'alldone'),
  };
}

/** Korr's HUNT is a two-step combat mission, not an item fetch. */
function huntStage(speaker: string): Conversation {
  // Saber-tooth still alive -> nudge toward the cave. Saber-tooth down but
  // mammoth still alive -> acknowledge and point to the mammoth hunt.
  const state = gameState.saberToothDefeated ? 'complete' : 'progress';
  return { speaker, bubbles: bubblesFor(speaker, state) };
}

function requirementsMet(def: MissionDef): boolean {
  if (def.blockedBy && !gameState.isComplete(def.blockedBy)) return false;
  if (!def.requires) return false; // combat missions complete elsewhere (M6)
  return Object.entries(def.requires).every(
    ([res, qty]) => gameState.inventory[res as ResourceId] >= (qty ?? 0),
  );
}

function consume(req: MissionDef['requires']): void {
  if (!req) return;
  for (const [res, qty] of Object.entries(req)) gameState.addItem(res as ResourceId, -(qty ?? 0));
}

function grant(grants: MissionDef['grants']): void {
  if (!grants) return;
  for (const [res, qty] of Object.entries(grants)) gameState.addItem(res as ResourceId, qty ?? 0);
}

/** Fill a giver's PROGRESS template from live counts (see formatProgress). */
function progressText(def: MissionDef): string {
  const line = DialogueRegistry.find(def.giver, 'progress');
  const raw = line ? DialogueRegistry.bubbles(line)[0] : '...';
  const inv = gameState.inventory;
  const need = def.requires ?? {};
  const rem: Remaining = {
    sticks: Math.max(0, (need.stick ?? 0) - inv.stick),
    stones: Math.max(0, (need.stone ?? 0) - inv.stone),
    berries: Math.max(0, (need.berry ?? 0) - inv.berry),
  };
  return formatProgress(raw, rem);
}

type Remaining = { sticks: number; stones: number; berries: number };

/**
 * Fill a PROGRESS template's count tokens with grammatically correct text:
 * proper singular/plural, and dropping any clause whose requirement is already
 * met (e.g. "short 5 sticks and 3 cold grey stones" becomes "short 3 cold grey
 * stones" once the sticks are in). Item nouns stay in the catalogue strings so
 * each giver keeps their voice (e.g. Sha's "cold grey stone(s)").
 */
function formatProgress(template: string, rem: Remaining): string {
  const GONE = '@@@'; // sentinel marking a satisfied (dropped) clause
  // Singularise a trailing relative clause too ("that snap" -> "that snaps").
  const fixVerb = (trail: string, n: number) =>
    n === 1 ? trail.replace(/\bsnap\b/, 'snaps') : trail;
  let s = template;
  // "{x_remaining} <noun>(s)<qualifier>" -> "N noun(s) qualifier" / dropped.
  // The qualifier (e.g. " that snap") runs up to the next "and" or punctuation.
  s = s.replace(
    /\{(sticks|stones|berries)_remaining\}\s+([a-z ]+?)\(s\)([a-z ]*?)(?=\s+and\s+|[.,])/g,
    (_m, key: string, noun: string, trail: string) => {
      const n = rem[key as keyof Remaining];
      return n === 0 ? GONE : `${n} ${noun.trim()}${n === 1 ? '' : 's'}${fixVerb(trail, n)}`;
    },
  );
  // "{berries_remaining} <noun>(y/ies)<qualifier>" -> "N berry/berries qualifier"
  s = s.replace(
    /\{(berries)_remaining\}\s+([a-z ]+?)\(y\/ies\)([a-z ]*?)(?=\s+and\s+|[.,])/g,
    (_m, key: string, noun: string, trail: string) => {
      const n = rem[key as keyof Remaining];
      return n === 0 ? GONE : `${n} ${noun.trim()}${n === 1 ? 'y' : 'ies'}${trail}`;
    },
  );
  return s
    .replace(/@@@\s*and\s*/g, '') // "<dropped> and ..."
    .replace(/\s*and\s*@@@/g, '') // "... and <dropped>"
    .replace(/@@@/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([.,])/g, '$1')
    .trim();
}

function bubblesFor(
  speaker: string,
  state: 'assign' | 'progress' | 'complete' | 'lesson' | 'alldone',
): string[] {
  const line = DialogueRegistry.find(speaker, state);
  return line ? DialogueRegistry.bubbles(line) : ['...'];
}
