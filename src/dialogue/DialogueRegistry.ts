import data from '../data/dialogue.json';
import type { DialogueLine, DialogueState, MissionId } from '../types';

const LINES = data.dialogue as DialogueLine[];

/**
 * Read-only lookup over the Characters dialogue catalogue. Scenes/controllers
 * query by id or by (character, state) so no dialogue strings are hard-coded.
 */
export const DialogueRegistry = {
  byId(id: string): DialogueLine | undefined {
    return LINES.find((l) => l.id === id);
  },

  /** Find a line for a character in a state; for `suggest`, also match the target. */
  find(character: string, state: DialogueState, suggests?: MissionId): DialogueLine | undefined {
    return LINES.find(
      (l) =>
        l.character === character &&
        l.state === state &&
        (suggests === undefined || l.suggests === suggests),
    );
  },

  /** Normalise a line's text to an array of bubbles. */
  bubbles(line: DialogueLine): string[] {
    return Array.isArray(line.text) ? line.text : [line.text];
  },
};
