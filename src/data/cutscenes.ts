/**
 * Cutscene panel data (captions verbatim from the "Cut scenes" spec page).
 * Each panel is a still with a caption; for now the still is a tinted
 * placeholder, swapped for real 1920×1080 art later via the manifest (add an
 * `image` key and load it in Preload). Branching/sequencing lives in the flow
 * orchestration (scenes/flow.ts), not here — this file is pure data.
 */
export interface Panel {
  id: string;
  caption: string;
  /** Optional speaker (only Sid speaks in cutscenes; otherwise it's narration). */
  speaker?: string;
  /** Big centred title text (the intro title card). */
  title?: string;
  /** Title logo texture key, shown centred instead of `title` text. */
  titleImage?: string;
  /** Real still-panel texture key (cover-fit by CutsceneScene). */
  image?: string;
  /** Placeholder background tint, shown only when `image` is absent. */
  tint?: number;
}

const SKY = 0x4a6a8a;
const PORTAL = 0x3a2a5a;
const DAWN = 0x8a6a4a;
const FIRE = 0x5a2a1a;
const FARM = 0x4a5a2a;

export const CUTSCENES = {
  intro: [
    { id: 'CUT_INTRO_01', image: 'cut_intro_01', caption: 'Larry was just out for a wander, same as any other day.', tint: SKY },
    { id: 'CUT_INTRO_02', image: 'cut_intro_02', caption: '...until the ground had other ideas.', tint: 0x3a4a3a },
    { id: 'CUT_INTRO_03', image: 'cut_intro_03', caption: 'Oh—!', tint: 0x2a2a3a },
    { id: 'CUT_INTRO_04', image: 'cut_intro_04', caption: 'Down, and down, and a very long way back...', tint: PORTAL },
    { id: 'CUT_INTRO_05', image: 'cut_intro_05', caption: '...and landed somewhere very, very old.', tint: DAWN },
    {
      id: 'CUT_INTRO_06',
      image: 'cut_intro_06',
      titleImage: 'title',
      caption: 'Best go and say hello.',
      tint: 0x2a3a4a,
    },
  ] as Panel[],

  endSetup: [
    {
      id: 'CUT_END_01',
      image: 'cut_end_01',
      caption: 'With the tribe fed, armed, warm and safe, Larry followed the firelight to a cave by the sea.',
      tint: FIRE,
    },
    {
      id: 'CUT_END_02',
      image: 'cut_end_02',
      speaker: 'Sid',
      caption: "You've done it all, Larry. Now there's just one last question.",
      tint: FIRE,
    },
    {
      id: 'CUT_END_03',
      image: 'cut_end_03',
      speaker: 'Sid',
      caption:
        'Will you keep wandering the land as your tribe always has... or stay, and learn to grow your food from the earth?',
      tint: FIRE,
    },
  ] as Panel[],

  choiceCaption: 'Choose your path:',

  endNomadic: [
    {
      id: 'CUT_END_NOMADIC',
      image: 'cut_end_nomadic',
      caption: 'And so the tribe wandered on, as they always had — over the next hill, and the next...',
      tint: DAWN,
    },
  ] as Panel[],

  endFarming: [
    {
      id: 'CUT_END_FARMING',
      image: 'cut_end_farming',
      caption:
        'Larry stayed. The tribe planted seeds, raised a home, and never went hungry again — the very first step out of the Stone Age.',
      tint: FARM,
    },
    {
      id: 'CUT_END_CAVE_ART',
      image: 'cut_end_cave_art',
      caption:
        "Sha and Ko had been busy too — daubing Larry's adventures onto the cave wall, so the tribe would never forget the stranger who fell from the sky.",
      tint: FIRE,
    },
    {
      id: 'CUT_END_CAVE_ART_PAN',
      image: 'cut_end_cave_art_pan',
      caption: 'Every challenge, painted in a row — the whole legend, on a single wall.',
      tint: FIRE,
    },
    {
      id: 'CUT_END_FARMING_LEARN',
      image: 'cut_end_farming_learn',
      caption:
        'This is how it really happened: when people learned to farm, they could finally settle in one place. (And that changed everything.)',
      tint: FARM,
    },
  ] as Panel[],

  /** End credits (first line renders large as the title). */
  credits: [
    'LEGEND OF LARRY',
    'Back to the Stone Age',
    '',
    '— Design —',
    'Olivia Gunaca',
    'James Gunaca',
    '',
    '— Story & Dialogue —',
    'Olivia Gunaca',
    '',
    '— Art —',
    'Olivia Gunaca',
    'ChatGPT',
    '',
    '— Code —',
    'Olivia Gunaca',
    'James Gunaca',
    'Claude',
    '',
    '— Music & Sound —',
    'Olivia Gunaca',
    'James Gunaca',
    'Suno',
    '',
    '— Special Thanks —',
    'SungHee Gunaca',
    'Sycamore Class',
    'Maple Class',
    'Year 4 Teachers',
    '',
    'Thanks for playing!',
  ],
} as const;
