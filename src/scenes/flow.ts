import Phaser from 'phaser';
import { CUTSCENES } from '../data/cutscenes';
import { gameState } from '../state/GameState';
import { SaveSystem } from '../save/SaveSystem';
import { music } from '../audio/Music';
import type { CutsceneConfig } from './CutsceneScene';

/**
 * Game flow orchestration: how scenes chain together. Kept out of the scenes
 * themselves so the branching (intro → play → endgame → endings → restart) reads
 * in one place. Each function takes the calling scene and uses its scene manager.
 */

/** Play the intro, then drop into the Overworld at the Settlement. */
export function startIntro(scene: Phaser.Scene): void {
  music.play('intro');
  const config: CutsceneConfig = { panels: CUTSCENES.intro, onComplete: enterOverworld };
  scene.scene.start('Cutscene', config);
}

/** Fresh run: wipe progress + save and play the intro again (restart / replay). */
export function startNewGame(scene: Phaser.Scene): void {
  gameState.reset();
  SaveSystem.clear(); // after reset: reset can trigger a stray autosave from a live Overworld
  startIntro(scene);
}

/** Resume from the saved game (Overworld loads the saved screen/state). */
export function resumeGame(scene: Phaser.Scene): void {
  scene.scene.start('Overworld', { resume: true });
}

/** Start fresh at the Settlement. `resume:false` is explicit because Phaser keeps
 * the previous start-data if you omit it — a bare start() could inherit a stale
 * `{resume:true}` from an earlier Continue and load the last tile instead. */
function enterOverworld(scene: Phaser.Scene): void {
  scene.scene.start('Overworld', { resume: false });
}

/** All five challenges done → the cave-fire choice (called from the Overworld). */
export function startEndgame(scene: Phaser.Scene): void {
  // Roll the warm credits theme across the whole endgame — the cave-fire choice,
  // both endings' panels, and into the Credits scene (which no-ops the same track).
  music.play('credits');
  const config: CutsceneConfig = {
    panels: CUTSCENES.endSetup,
    choice: {
      caption: CUTSCENES.choiceCaption,
      options: [
        { label: 'Stay nomadic', next: endNomadic },
        { label: 'Learn to farm', next: endFarming },
      ],
    },
  };
  scene.scene.start('Cutscene', config);
}

/** Nomadic ending: a single send-off panel, then a clean restart that lands on
 * the intro's final "Best go and say hello" panel (the settlement vista) before
 * dropping back into the Overworld. Progress is wiped first. */
function endNomadic(scene: Phaser.Scene): void {
  const config: CutsceneConfig = {
    panels: CUTSCENES.endNomadic,
    onComplete: (s) => {
      gameState.reset();
      SaveSystem.clear();
      const hello = CUTSCENES.intro[CUTSCENES.intro.length - 1];
      s.scene.start('Cutscene', { panels: [hello], onComplete: enterOverworld });
    },
  };
  scene.scene.start('Cutscene', config);
}

function endFarming(scene: Phaser.Scene): void {
  const config: CutsceneConfig = {
    panels: CUTSCENES.endFarming,
    onComplete: (s) => s.scene.start('Credits'),
  };
  scene.scene.start('Cutscene', config);
}
