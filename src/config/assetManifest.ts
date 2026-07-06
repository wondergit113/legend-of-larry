/**
 * Single source of truth for asset keys → file paths. The Preload scene walks
 * this manifest, so dropping in final art later means adding/replacing a path
 * here — no scene code changes.
 *
 * For M0/M1 we have no real files yet, so the manifest is empty and the Preload
 * scene generates coloured-box placeholder textures programmatically (see
 * PreloadScene). Real entries will look like:
 *   images: [{ key: 'bg-C2', path: 'assets/bg/C2.png' }],
 */
export interface ImageAsset {
  key: string;
  path: string;
}

export interface AudioAsset {
  key: string;
  paths: string[]; // multiple formats for browser compatibility
}

export interface SheetAsset {
  key: string;
  path: string;
  frameWidth: number;
  frameHeight: number;
}

export const MANIFEST: {
  images: ImageAsset[];
  spritesheets: SheetAsset[];
  audio: AudioAsset[];
} = {
  // Real character sprites extracted from the Notion reference sheets. Loaded
  // under the per-character key so they override the generated placeholder box.
  images: [
    { key: 'title', path: 'assets/ui/title.png' }, // game logo (pause header + intro title card)
    // Overworld backgrounds — one per screen (cover-fit to 1920×1080 by scripts/process_bg.py).
    { key: 'bg_A1', path: 'assets/bg/A1.png' },
    { key: 'bg_A2', path: 'assets/bg/A2.png' },
    { key: 'bg_A3', path: 'assets/bg/A3.png' },
    { key: 'bg_A4', path: 'assets/bg/A4.png' },
    { key: 'bg_B1', path: 'assets/bg/B1.png' },
    { key: 'bg_B2', path: 'assets/bg/B2.png' },
    { key: 'bg_B3', path: 'assets/bg/B3.png' },
    { key: 'bg_B4', path: 'assets/bg/B4.png' },
    { key: 'bg_C1', path: 'assets/bg/C1.png' },
    { key: 'bg_C2', path: 'assets/bg/C2.png' },
    { key: 'bg_C3', path: 'assets/bg/C3.png' },
    { key: 'bg_C4', path: 'assets/bg/C4.png' },
    { key: 'bg_D1', path: 'assets/bg/D1.png' },
    { key: 'bg_D2', path: 'assets/bg/D2.png' },
    { key: 'bg_D3', path: 'assets/bg/D3.png' },
    { key: 'bg_D4', path: 'assets/bg/D4.png' },
    // Cave interiors (CombatScene = saber-tooth; CaveScene = D3 drawings cave).
    { key: 'cave_saber', path: 'assets/bg/cave_saber.png' },
    { key: 'cave_d3', path: 'assets/bg/cave_d3.png' },
    { key: 'ph-player', path: 'assets/sprites/larry.png' },
    { key: 'ph-npc-sha', path: 'assets/sprites/sha.png' },
    { key: 'ph-npc-amma', path: 'assets/sprites/amma.png' },
    { key: 'ph-npc-tuk', path: 'assets/sprites/tuk.png' },
    { key: 'ph-npc-ko', path: 'assets/sprites/ko.png' },
    { key: 'ph-npc-korr', path: 'assets/sprites/korr.png' },
    { key: 'ph-npc-sid', path: 'assets/sprites/sid.png' },
    { key: 'ph-sabertooth', path: 'assets/sprites/sabertooth.png' },
    { key: 'ph-mammoth', path: 'assets/sprites/mammoth.png' },
    // HUD hearts (5 quarter-fill states) + item icons, loaded under the same
    // keys the placeholder generators use so they override the coloured boxes.
    { key: 'ph-heart-0', path: 'assets/sprites/heart_0.png' },
    { key: 'ph-heart-1', path: 'assets/sprites/heart_1.png' },
    { key: 'ph-heart-2', path: 'assets/sprites/heart_2.png' },
    { key: 'ph-heart-3', path: 'assets/sprites/heart_3.png' },
    { key: 'ph-heart-4', path: 'assets/sprites/heart_4.png' },
    { key: 'ph-item-stick', path: 'assets/sprites/stick.png' },
    { key: 'ph-item-stone', path: 'assets/sprites/stone.png' },
    { key: 'ph-item-berry', path: 'assets/sprites/berry.png' },
    { key: 'ph-item-fish', path: 'assets/sprites/fish.png' },
    // Cutscene still panels (16:9), cover-fit to 1920×1080 by the CutsceneScene.
    // Keyed by filename base; Panel.image in data/cutscenes.ts references these.
    { key: 'cut_intro_01', path: 'assets/cutscenes/cut_intro_01.png' },
    { key: 'cut_intro_02', path: 'assets/cutscenes/cut_intro_02.png' },
    { key: 'cut_intro_03', path: 'assets/cutscenes/cut_intro_03.png' },
    { key: 'cut_intro_04', path: 'assets/cutscenes/cut_intro_04.png' },
    { key: 'cut_intro_05', path: 'assets/cutscenes/cut_intro_05.png' },
    { key: 'cut_intro_06', path: 'assets/cutscenes/cut_intro_06.png' },
    { key: 'cut_end_01', path: 'assets/cutscenes/cut_end_01.png' },
    { key: 'cut_end_02', path: 'assets/cutscenes/cut_end_02.png' },
    { key: 'cut_end_03', path: 'assets/cutscenes/cut_end_03.png' },
    { key: 'cut_end_nomadic', path: 'assets/cutscenes/cut_end_nomadic.png' },
    { key: 'cut_end_nomadic_loop', path: 'assets/cutscenes/cut_end_nomadic_loop.png' },
    { key: 'cut_end_farming', path: 'assets/cutscenes/cut_end_farming.png' },
    { key: 'cut_end_cave_art', path: 'assets/cutscenes/cut_end_cave_art.png' },
    { key: 'cut_end_cave_art_pan', path: 'assets/cutscenes/cut_end_cave_art_pan.png' },
    { key: 'cut_end_farming_learn', path: 'assets/cutscenes/cut_end_farming_learn.png' },
    { key: 'cut_end_credits', path: 'assets/cutscenes/cut_end_credits.png' },
    { key: 'cut_end_theend', path: 'assets/cutscenes/cut_end_theend.png' },
  ],
  // Larry's animation sheets. All share the uniform 790×757 cell (PLAYER.FRAME_*).
  spritesheets: [
    { key: 'larry-walk', path: 'assets/sprites/larry_walk.png', frameWidth: 1052, frameHeight: 787 },
    { key: 'larry-punch', path: 'assets/sprites/larry_punch.png', frameWidth: 1052, frameHeight: 787 },
    { key: 'larry-spear', path: 'assets/sprites/larry_spear.png', frameWidth: 1052, frameHeight: 787 },
    // Mammoth: still / walk1 / walk2 / attack1 / attack2 in one feet-aligned cell.
    { key: 'mammoth-anim', path: 'assets/sprites/mammoth_anim.png', frameWidth: 616, frameHeight: 362 },
    // Saber-tooth: still / walk1 / walk2 / strike1 / strike2 in one feet-aligned cell.
    { key: 'sabertooth-anim', path: 'assets/sprites/sabertooth_anim.png', frameWidth: 1946, frameHeight: 505 },
  ],
  // Background music (roadmap M11). Loaded through the manifest; played by the
  // MusicManager, which crossfades between them by game context.
  audio: [
    { key: 'music-intro', paths: ['assets/music/intro.mp3'] },
    { key: 'music-overworld', paths: ['assets/music/overworld.mp3'] },
    { key: 'music-cave', paths: ['assets/music/cave.mp3'] },
    { key: 'music-boss', paths: ['assets/music/boss-fight.mp3'] },
    { key: 'music-credits', paths: ['assets/music/credits.mp3'] },
  ],
};

/** Music track keys (loaded above, referenced by the MusicManager). */
export const MUSIC = {
  INTRO: 'music-intro',
  OVERWORLD: 'music-overworld',
  CAVE: 'music-cave',
  BOSS: 'music-boss',
  CREDITS: 'music-credits',
} as const;

/** Larry animation keys (registered in Preload, played by Player). */
export const ANIM = {
  IDLE: 'larry-idle',
  WALK: 'larry-walk-anim',
  PUNCH: 'larry-punch-anim',
  SPEAR: 'larry-spear-anim',
} as const;

/** Enemy animation keys (registered in Preload, played by Enemy per AI state). */
export const ENEMY_ANIM = {
  MAMMOTH_IDLE: 'mammoth-idle',
  MAMMOTH_WALK: 'mammoth-walk',
  MAMMOTH_ATTACK: 'mammoth-attack',
  SABER_IDLE: 'saber-idle',
  SABER_WALK: 'saber-walk',
  SABER_ATTACK: 'saber-attack',
} as const;

/** Texture keys for the programmatic placeholders generated in Preload. */
export const PLACEHOLDER = {
  PLAYER: 'ph-player',
  SOLID: 'ph-solid',
  GROUND: 'ph-ground',
  ITEM_STICK: 'ph-item-stick',
  ITEM_STONE: 'ph-item-stone',
  ITEM_BERRY: 'ph-item-berry',
  ITEM_FISH: 'ph-item-fish',
  NPC: 'ph-npc',
  SID: 'ph-npc-sid',
  SABERTOOTH: 'ph-sabertooth',
  MAMMOTH: 'ph-mammoth',
  CAVE: 'ph-cave',
} as const;

/** Heart HUD texture key for a given quarter-fill state (0–4 quarters). */
export const heartKey = (quarters: number): string => `ph-heart-${quarters}`;

/** Per-character placeholder texture key (tinted with their real palette colour). */
export const npcKey = (character: string): string => `ph-npc-${character.toLowerCase()}`;
