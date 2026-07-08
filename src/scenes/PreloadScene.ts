import Phaser from 'phaser';
import { MANIFEST, PLACEHOLDER, ANIM, ENEMY_ANIM, heartKey, npcKey } from '../config/assetManifest';
import { PLAYER } from '../config/gameConfig';
import { CHARACTER_COLOR, ENEMY_COLOR } from '../data/palette';
import { music } from '../audio/Music';

/**
 * Preload: loads everything declared in the asset manifest, then generates
 * coloured-box placeholder textures for art that doesn't exist yet. When real
 * assets are added to the manifest they load here automatically; placeholders
 * only fill the gaps.
 */
/** The HTML loading splash's controls (defined inline in index.html). */
type Splash = { setProgress(p: number): void; ready(): void } | undefined;
const splash = (): Splash => (window as unknown as { __larrySplash?: Splash }).__larrySplash;

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('Preload');
  }

  preload(): void {
    // Drive the HTML loading bar through the (large) asset download.
    this.load.on('progress', (value: number) => splash()?.setProgress(value));

    for (const img of MANIFEST.images) this.load.image(img.key, img.path);
    for (const s of MANIFEST.spritesheets)
      this.load.spritesheet(s.key, s.path, { frameWidth: s.frameWidth, frameHeight: s.frameHeight });
    for (const aud of MANIFEST.audio) this.load.audio(aud.key, aud.paths);
  }

  create(): void {
    this.makePlaceholders();
    this.makeAnimations();
    // Hook the music manager to the game's sound system now that tracks are loaded.
    music.attach(this.sound);
    this.scene.start('Title');
    // Tell the splash we're ready — it invites the tap/keypress that both reveals
    // the game and unlocks audio (browsers block sound until a user gesture).
    splash()?.ready();
  }

  /**
   * Register Larry's animations. Idle is the single-frame idle image; walk loops;
   * punch/spear play once (~one attack cooldown). All share the uniform cell so
   * the Player can switch between them with a fixed scale + feet origin.
   */
  private makeAnimations(): void {
    if (this.anims.exists(ANIM.IDLE)) return;
    this.anims.create({ key: ANIM.IDLE, frames: [{ key: PLACEHOLDER.PLAYER }], frameRate: 1 });
    this.anims.create({
      key: ANIM.WALK,
      frames: this.anims.generateFrameNumbers('larry-walk', { start: 0, end: PLAYER.WALK_FRAMES - 1 }),
      frameRate: 8,
      repeat: -1,
    });
    this.anims.create({
      key: ANIM.PUNCH,
      frames: this.anims.generateFrameNumbers('larry-punch', { start: 0, end: PLAYER.PUNCH_FRAMES - 1 }),
      frameRate: 12,
    });
    this.anims.create({
      key: ANIM.SPEAR,
      frames: this.anims.generateFrameNumbers('larry-spear', { start: 0, end: PLAYER.SPEAR_FRAMES - 1 }),
      frameRate: 12,
    });

    // Mammoth: cell 0 = still, 1–2 = walk, 3–4 = attack (played per AI state).
    this.anims.create({ key: ENEMY_ANIM.MAMMOTH_IDLE, frames: [{ key: 'mammoth-anim', frame: 0 }], frameRate: 1 });
    this.anims.create({
      key: ENEMY_ANIM.MAMMOTH_WALK,
      frames: this.anims.generateFrameNumbers('mammoth-anim', { start: 1, end: 2 }),
      frameRate: 5,
      repeat: -1,
    });
    this.anims.create({
      key: ENEMY_ANIM.MAMMOTH_ATTACK,
      frames: this.anims.generateFrameNumbers('mammoth-anim', { start: 3, end: 4 }),
      frameRate: 7,
      repeat: -1,
    });

    // Saber-tooth: cell 0 = still, 1–2 = walk, 3–4 = strike.
    this.anims.create({ key: ENEMY_ANIM.SABER_IDLE, frames: [{ key: 'sabertooth-anim', frame: 0 }], frameRate: 1 });
    this.anims.create({
      key: ENEMY_ANIM.SABER_WALK,
      frames: this.anims.generateFrameNumbers('sabertooth-anim', { start: 1, end: 2 }),
      frameRate: 7,
      repeat: -1,
    });
    this.anims.create({
      key: ENEMY_ANIM.SABER_ATTACK,
      frames: this.anims.generateFrameNumbers('sabertooth-anim', { start: 3, end: 4 }),
      frameRate: 9,
      repeat: -1,
    });
  }

  /** Generate simple solid-colour textures so the scaffold renders without art. */
  private makePlaceholders(): void {
    // Player: Larry's denim-blue hero colour (Characters palette).
    this.makeRect(PLACEHOLDER.PLAYER, PLAYER.SPRITE_W, PLAYER.SPRITE_H, CHARACTER_COLOR.Larry);
    // Solid blocks: fixed dark brown for contrast against any biome tint.
    this.makeRect(PLACEHOLDER.SOLID, 1, 1, 0x4a3826);
    // Ground: white so per-biome tints render as their true colour.
    this.makeRect(PLACEHOLDER.GROUND, 1, 1, 0xffffff);

    // Pickup items (rough shapes/colours until real icons land).
    this.makeRect(PLACEHOLDER.ITEM_STICK, 48, 16, 0x9a6b3a);
    this.makeRect(PLACEHOLDER.ITEM_STONE, 40, 32, 0x9a9aa2);
    this.makeRect(PLACEHOLDER.ITEM_BERRY, 32, 32, 0x8a2a4a);
    this.makeRect(PLACEHOLDER.ITEM_FISH, 48, 24, 0x4a8ad0);

    // Per-character NPC placeholders, each tinted with their real palette colour.
    this.makeRect(PLACEHOLDER.NPC, 64, 88, 0xc89b5a); // generic fallback
    for (const [name, color] of Object.entries(CHARACTER_COLOR)) {
      const h = name === 'Sid' ? 72 : 88; // Sid is a bit shorter
      this.makeRect(npcKey(name), 64, h, color);
    }

    // Enemies (sizes per Tech Spec §1, ×4) + the A1 cave mouth.
    this.makeRect(PLACEHOLDER.SABERTOOTH, 192, 112, ENEMY_COLOR.saberTooth);
    this.makeRect(PLACEHOLDER.MAMMOTH, 384, 256, ENEMY_COLOR.mammoth);
    this.makeRect(PLACEHOLDER.CAVE, 176, 160, 0x161018);

    // Hearts: 5 quarter-fill states (0–4 quarters → empty…full).
    for (let q = 0; q <= 4; q++) this.makeHeart(q);
  }

  /** A 48×48 heart placeholder filled left-to-right by quarter. */
  private makeHeart(quarters: number): void {
    const key = heartKey(quarters);
    if (this.textures.exists(key)) return;
    const g = this.add.graphics();
    g.fillStyle(0x40121a, 1); // empty base
    g.fillRect(0, 0, 48, 48);
    if (quarters > 0) {
      g.fillStyle(0xe23b4e, 1); // filled portion
      g.fillRect(0, 0, 48 * (quarters / 4), 48);
    }
    g.lineStyle(4, 0x000000, 1);
    g.strokeRect(0, 0, 48, 48);
    g.generateTexture(key, 48, 48);
    g.destroy();
  }

  private makeRect(key: string, w: number, h: number, color: number): void {
    if (this.textures.exists(key)) return;
    const g = this.add.graphics();
    g.fillStyle(color, 1);
    g.fillRect(0, 0, w, h);
    g.generateTexture(key, w, h);
    g.destroy();
  }
}
