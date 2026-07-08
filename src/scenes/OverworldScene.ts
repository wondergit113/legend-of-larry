import Phaser from 'phaser';
import { GAME, BIOME_TINT, TRANSITION, SURVIVAL, FEATURES } from '../config/gameConfig';
import { PLACEHOLDER, npcKey } from '../config/assetManifest';
import { InputManager } from '../input/InputManager';
import { Player } from '../entities/Player';
import { ScreenRegistry } from '../world/ScreenRegistry';
import { neighbour } from '../world/grid';
import { START_SCREEN, START_POS } from '../data/screens';
import { itemsForScreen, ITEM_TEXTURE, ITEM_DISPLAY_H } from '../data/items';
import { npcsForScreen } from '../data/npcs';
import { waterFor } from '../data/water';
import { CHARACTER_HEIGHT } from '../data/palette';
import { Enemy } from '../entities/Enemy';
import { ENEMIES } from '../data/enemies';
import { applyContactDamage, performAttack } from '../combat/CombatSystem';
import { talkToGiver } from '../missions/MissionController';
import { talkToSid } from '../missions/SidController';
import { installDebug } from '../debug/DebugSystem';
import { debug, debugEvents } from '../debug/debugState';
import { startEndgame } from './flow';
import { SaveSystem } from '../save/SaveSystem';
import { sfx } from '../audio/Sfx';
import { music } from '../audio/Music';
import { gameState } from '../state/GameState';
import type { Direction, MissionId, Rect, ResourceId, ScreenDef, ScreenId } from '../types';

/** The kinds of zone the debug picker can author. */
type PickMode = 'solid' | 'wade' | 'cave';

/** Maps a travel direction to the screen-offset (in screens) of the next room. */
const DIR_OFFSET: Record<Direction, { x: number; y: number }> = {
  right: { x: 1, y: 0 },
  left: { x: -1, y: 0 },
  down: { x: 0, y: 1 },
  up: { x: 0, y: -1 },
};

/**
 * Overworld: the 16-room grid. Renders one screen at a time as a fixed-camera
 * room and performs A-Link-to-the-Past-style swipe transitions between adjacent
 * rooms when Larry walks into an edge that has an allowed exit (per the Map).
 *
 * Transition technique: the current room sits at world origin; on a transition
 * the next room is built one screen-width/height away in the travel direction
 * and the camera scrolls to it (with Larry tweened into the new room). Once the
 * scroll completes everything is normalised back to the origin in a single
 * frame — visually seamless because camera and objects shift by the same offset.
 */
export class OverworldScene extends Phaser.Scene {
  private controls!: InputManager;
  private player!: Player;

  private currentId!: ScreenId;
  private currentRoom!: Phaser.GameObjects.Container;
  private solids!: Phaser.Physics.Arcade.StaticGroup;
  private solidCollider?: Phaser.Physics.Arcade.Collider;
  /** Red debug overlays for the current room's collision rects (debug mode). */
  private solidDebugRects: Phaser.GameObjects.Rectangle[] = [];
  /** Blue debug overlays for the current room's wade zones (debug mode). */
  private wadeDebugRects: Phaser.GameObjects.Rectangle[] = [];
  /** Purple debug overlay for the current room's cave-mouth zone (debug mode). */
  private caveDebugRect?: Phaser.GameObjects.Rectangle;
  /** Drag state for the debug collision picker (see installSolidPicker). */
  private dragStart: { x: number; y: number } | null = null;
  private dragPreview?: Phaser.GameObjects.Rectangle;
  /** Which zone kind the picker is authoring: solid (green), wade (cyan), cave (purple). */
  private pickMode: PickMode = 'solid';
  /** Preview boxes drawn this screen, each tagged with its mode (cleared on room change). */
  private pickedRects: { r: Phaser.GameObjects.Rectangle; mode: PickMode }[] = [];
  private items!: Phaser.Physics.Arcade.Group;
  private npcs!: Phaser.Physics.Arcade.StaticGroup;
  private npcLabels: Phaser.GameObjects.Text[] = [];
  /** Per-NPC decor (contact ellipse + blurred silhouette) to tear down on room change. */
  private npcShadows: Phaser.GameObjects.GameObject[] = [];
  private enemies!: Phaser.Physics.Arcade.Group;
  private fish!: Phaser.GameObjects.Group;
  /** Shallow-water regions for the current room (water screens), else empty. */
  private wadeRects: Rect[] = [];
  /** Active cave-mouth trigger for the current room (A1 only), else null. */
  private caveRect: Rect | null = null;
  /** Must step off the cave mouth before it triggers again (avoids re-entry loop). */
  private caveArmed = true;
  /** Set on death; consumed next frame so we respawn outside the physics step. */
  private pendingRespawn = false;
  /** Guards the one-shot auto-transport to the endgame. */
  private endgameTriggered = false;
  private transitioning = false;
  private dialogueOpen = false;
  /** Interact must be released before it can fire again (prevents the dialogue
   * close-press from instantly re-opening the next conversation). */
  private interactArmed = true;

  private hudLine1!: Phaser.GameObjects.Text;
  private roomLabel!: Phaser.GameObjects.Text;
  private controlsHint!: Phaser.GameObjects.Text;
  /** Last device the control hint was drawn for (null = not yet set). */
  private hintPad: boolean | null = null;

  private resume = false;
  private saveOnMissions = (): void => this.saveGame();

  constructor() {
    super('Overworld');
  }

  init(data: { resume?: boolean }): void {
    this.resume = data?.resume ?? false;
  }

  create(): void {
    // Reset per-run flags — Phaser reuses the scene instance across restarts.
    this.endgameTriggered = false;
    this.pendingRespawn = false;
    this.transitioning = false;
    this.dialogueOpen = false;
    this.interactArmed = true;
    this.caveArmed = true;

    this.controls = new InputManager(this);
    this.physics.world.setBounds(0, 0, GAME.WIDTH, GAME.HEIGHT);

    this.player = new Player(this, GAME.WIDTH / 2, GAME.HEIGHT / 2);
    this.player.setDepth(5);

    // Pickups: auto-collect on overlap (Tech Spec §4). The group persists; its
    // children are cleared/repopulated per room.
    this.items = this.physics.add.group();
    this.physics.add.overlap(this.player, this.items, (_p: unknown, obj: unknown) => {
      const it = obj as Phaser.Physics.Arcade.Image;
      gameState.addItem(it.getData('item') as ResourceId, 1);
      sfx.collect();
      it.destroy();
    });

    // Mission givers: solid, talk-to-on-interact.
    this.npcs = this.physics.add.staticGroup();
    this.physics.add.collider(this.player, this.npcs);

    // Enemies (the in-world mammoth). Solid — Larry can't walk onto/through it —
    // and contact still hurts (the collider callback fires while they touch).
    this.enemies = this.physics.add.group();
    this.physics.add.collider(this.player, this.enemies, (_p: unknown, obj: unknown) => {
      const landed = applyContactDamage(this.player, obj as Enemy, this.time.now);
      if (landed && gameState.hp <= 0) this.pendingRespawn = true;
    });

    // Fish: caught by attacking them in a wade zone (not auto-collected).
    this.fish = this.add.group();

    if (!this.scene.isActive('UI')) this.scene.launch('UI');
    this.createHud();
    installDebug(this);
    this.installSolidPicker();

    // Autosave on mission-state changes (Tech Spec §8).
    gameState.on('missions', this.saveOnMissions);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => gameState.off('missions', this.saveOnMissions));

    // Returning from the cave (CombatScene) resumes this scene — restore the
    // overworld/boss track that the cave's boss/cave theme replaced. Cleared
    // first so a restart (New Game reuses the instance) doesn't stack listeners.
    this.events.off(Phaser.Scenes.Events.RESUME);
    this.events.on(Phaser.Scenes.Events.RESUME, () => {
      this.updateMusic();
      this.controls.resync(); // don't re-read the held un-pause / cave-exit key
    });

    // Resume from a save, or start fresh at the Settlement.
    let startId: ScreenId = START_SCREEN;
    let px = START_POS.x;
    let py = START_POS.y;
    if (this.resume) {
      const saved = SaveSystem.load();
      if (saved) {
        gameState.loadSave(saved);
        startId = saved.screen;
        px = saved.px;
        py = saved.py;
      }
      this.resume = false;
    }
    this.loadScreen(startId, px, py);
    this.saveGame();
  }

  private saveGame(): void {
    SaveSystem.save(this.currentId, this.player.x, this.player.y);
  }

  override update(_time: number, delta: number): void {
    this.controls.update(); // snapshot input edges first
    this.updateControlsHint(); // swap keyboard/gamepad hint if a pad (dis)connects
    // Pause (Q / Start) — not mid-dialogue or mid-transition.
    if (this.controls.justPressed('pause') && !this.dialogueOpen && !this.transitioning) {
      this.scene.launch('Pause');
      this.scene.pause();
      return;
    }
    if (this.pendingRespawn) {
      this.pendingRespawn = false;
      this.respawnAtSettlement();
      return;
    }
    if (this.transitioning || this.dialogueOpen) return;

    // TEMPORARY live-demo shortcut (remove with FEATURES.demoCompleteAllKey):
    // O / controller X force-completes every mission so the ending can be shown
    // on demand. The endgame check just below then fires this same frame.
    if (
      FEATURES.demoCompleteAllKey &&
      !this.endgameTriggered &&
      this.controls.justPressed('demoComplete')
    ) {
      gameState.debugCompleteAll();
    }

    // All five challenges done → auto-transport to the cave-fire endgame.
    if (!this.endgameTriggered && gameState.allMissionsComplete()) {
      this.endgameTriggered = true;
      this.beginEndgame();
      return;
    }

    const time = this.time.now;

    // Hunger drains until the Food challenge is done; can eventually be fatal.
    gameState.tickHunger(delta);
    if (gameState.hp <= 0) {
      this.pendingRespawn = true;
      return;
    }

    // Wade zones slow movement.
    this.player.speedScale = this.inWade() ? SURVIVAL.WADE_SPEED_SCALE : 1;
    this.player.update(this.controls);

    // Combat: attack on X (hits enemies and catches fish), run enemy AI.
    if (this.controls.justPressed('attack')) {
      performAttack(this, this.player, time, { enemies: this.enemies, fish: this.fish });
    }
    for (const obj of this.enemies.getChildren()) {
      (obj as Enemy).updateAI(this.player.x, this.player.y, time);
    }

    // Interaction (Z) — re-arm only once released so closing doesn't re-fire.
    if (!this.controls.isDown('interact')) this.interactArmed = true;
    if (this.controls.justPressed('interact') && this.interactArmed) {
      this.interactArmed = false;
      this.tryInteract();
    } else {
      this.checkEdgeExit();
    }

    this.checkCaveEntrance();
  }

  // --- Room loading ----------------------------------------------------------

  /** Replace the active room with `id`, placing Larry at (px, py). */
  private loadScreen(id: ScreenId, px: number, py: number): void {
    this.currentRoom?.destroy();
    this.currentId = id;
    this.currentRoom = this.buildRoom(ScreenRegistry.get(id), 0, 0);
    this.attachSolids(ScreenRegistry.get(id));
    this.populateItems(id);
    this.populateNpcs(id);
    this.populateEnemies(id);
    this.populateFish(id);
    this.caveRect = ScreenRegistry.get(id).cave ?? null;
    this.wadeRects = waterFor(id)?.wade ?? [];
    this.player.place(px, py);
    this.updateHud();
    this.updateMusic();
  }

  /**
   * Pick the right track for the current room: the boss theme on A4 while the
   * mammoth still roams there, otherwise the overworld theme. Called on every
   * room (re)load, after a transition, when the mammoth dies, and on resume from
   * the cave — `music.play` no-ops if it's already the right track.
   */
  private updateMusic(): void {
    const bossFight = this.currentId === 'A4' && !gameState.mammothDefeated;
    music.play(bossFight ? 'boss' : 'overworld');
  }

  /** Spawn this water screen's fish across its wade zones (attack them to catch). */
  private populateFish(id: ScreenId): void {
    this.clearFish();
    const water = waterFor(id);
    if (!water || water.wade.length === 0) return;
    const count = Phaser.Math.Between(water.fish[0], water.fish[1]);
    const scale = ITEM_DISPLAY_H.fish; // px height; scale applied below
    for (let i = 0; i < count; i++) {
      // Each fish picks a wade rect big enough to swim in.
      const r = Phaser.Utils.Array.GetRandom(water.wade) as Rect;
      const x = Phaser.Math.Between(r.x + Math.min(48, r.w / 2), r.x + r.w - Math.min(48, r.w / 2));
      const y = Phaser.Math.Between(r.y + Math.min(48, r.h / 2), r.y + r.h - Math.min(48, r.h / 2));
      const f = this.add.image(x, y, PLACEHOLDER.ITEM_FISH).setDepth(3);
      f.setScale(scale / f.height); // scale the real fish icon down
      this.animateFish(f, r);
      this.fish.add(f);
    }
  }

  /** Give a fish life: a gentle vertical bob and a slow horizontal drift within
   * the wade zone, facing its travel direction (the art faces one way). */
  private animateFish(f: Phaser.GameObjects.Image, wade: Rect): void {
    this.tweens.add({
      targets: f,
      y: f.y + Phaser.Math.Between(8, 16),
      duration: Phaser.Math.Between(700, 1100),
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
      delay: Phaser.Math.Between(0, 400),
    });
    const dir = Math.random() < 0.5 ? -1 : 1;
    const drift = Phaser.Math.Between(40, 90) * dir;
    const targetX = Phaser.Math.Clamp(f.x + drift, wade.x + 40, wade.x + wade.w - 40);
    // The fish art faces LEFT natively, so flip it to face RIGHT when swimming right.
    f.setFlipX(dir > 0);
    this.tweens.add({
      targets: f,
      x: targetX,
      duration: Phaser.Math.Between(1600, 2600),
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
      onYoyo: () => f.setFlipX(dir < 0), // now swimming the other way
      onRepeat: () => f.setFlipX(dir > 0),
    });
  }

  /** Remove all fish, killing their swim tweens first so none dangle. */
  private clearFish(): void {
    for (const f of this.fish.getChildren()) this.tweens.killTweensOf(f);
    this.fish.clear(true, true);
  }

  /** True when Larry's feet are within any of the current room's wade zones. */
  private inWade(): boolean {
    const px = this.player.x;
    const py = this.player.y;
    return this.wadeRects.some((r) => px > r.x && px < r.x + r.w && py > r.y && py < r.y + r.h);
  }

  /** The mammoth always roams A4 until it's been defeated (Map: A4). */
  private populateEnemies(id: ScreenId): void {
    this.enemies.clear(true, true);
    if (id === 'A4' && !gameState.mammothDefeated) {
      const mx = Phaser.Math.Between(520, GAME.WIDTH - 520);
      const my = Phaser.Math.Between(360, GAME.HEIGHT - 360);
      const mammoth = new Enemy(this, mx, my, ENEMIES.mammoth);
      // Immovable so the collider stops Larry against its bulk instead of the
      // 100-HP beast getting shoved around (it still chases via set velocity).
      (mammoth.body as Phaser.Physics.Arcade.Body).setImmovable(true);
      mammoth.onDeath = () => this.onMammothDefeated();
      this.enemies.add(mammoth);
    }
  }

  /** Place this screen's mission givers (Settlement only) as solid talk targets. */
  private populateNpcs(id: ScreenId): void {
    this.clearNpcs();
    for (const n of npcsForScreen(id)) {
      const keyed = npcKey(n.character);
      const tex = this.textures.exists(keyed) ? keyed : PLACEHOLDER.NPC;
      const sprite = this.npcs.create(n.x, n.y, tex) as Phaser.Physics.Arcade.Sprite;
      // Per-character height (proportional), feet at the placement point.
      const targetH = CHARACTER_HEIGHT[n.character] ?? 150;
      const scale = targetH / sprite.height;
      sprite.setOrigin(0.5, 1).setScale(scale).setFlipX(n.flip ?? false);
      sprite.setDepth(4).setData('character', n.character).setData('mission', n.mission ?? null);
      sprite.refreshBody();

      // Depth via a drop shadow: a light contact ellipse on the ground, plus a
      // blurred, semi-transparent black silhouette of the whole sprite behind it.
      if (FEATURES.npcDropShadow) {
        const ellipse = this.add
          .ellipse(n.x, n.y, sprite.displayWidth * 0.6, sprite.displayWidth * 0.18, 0x000000, 0.16)
          .setDepth(2);
        const silhouette = this.add
          .image(n.x + 14, n.y + 8, tex) // offset down-right so it reads as cast
          .setOrigin(0.5, 1)
          .setScale(scale)
          .setTintFill(0x000000) // solid black shape of the sprite
          .setAlpha(0.4)
          .setDepth(3);
        silhouette.preFX?.addBlur(0, 2, 2, 1.2, 0x000000, 6); // soft blur (WebGL only)
        this.npcShadows.push(ellipse, silhouette);
      }
      // Gentle idle "breathing" bob — scale Y only, so the feet stay planted.
      if (FEATURES.npcIdleBob) {
        this.tweens.add({
          targets: sprite,
          scaleY: scale * 1.035,
          duration: Phaser.Math.Between(1100, 1500),
          yoyo: true,
          repeat: -1,
          ease: 'Sine.InOut',
          delay: Phaser.Math.Between(0, 600), // desync so they don't bob in unison
        });
      }

      // NPC name labels are a debug aid — hidden unless debug mode is on.
      this.npcLabels.push(
        this.add
          .text(n.x, n.y - targetH - 12, n.character, {
            fontFamily: 'monospace',
            fontSize: '32px',
            color: '#ffffff',
          })
          .setOrigin(0.5)
          .setDepth(6)
          .setVisible(debug.overlays),
      );
    }
  }

  private clearNpcs(): void {
    for (const s of this.npcs.getChildren()) this.tweens.killTweensOf(s); // stop idle bobs
    this.npcs.clear(true, true);
    this.npcLabels.forEach((t) => t.destroy());
    this.npcLabels = [];
    this.npcShadows.forEach((s) => s.destroy());
    this.npcShadows = [];
  }

  /**
   * Spawn this screen's item (if any) at randomised walkable positions, a
   * partial quantity per visit. Items respawn naturally because this runs on
   * every (re)entry (Tech Spec §7).
   */
  private populateItems(id: ScreenId): void {
    this.items.clear(true, true);
    const defs = itemsForScreen(id);
    if (defs.length === 0) return;
    const screen = ScreenRegistry.get(id);
    // Pickups must stay out of the water, so gatherables are always reachable on foot.
    const wade = waterFor(id)?.wade ?? [];
    // Never more than 5 gatherables on a single tile, across all item types.
    const MAX_PER_TILE = 5;
    // Keep pickups from overlapping each other (or straddling item types): reject
    // spots within `minGap` of one already placed this visit.
    const taken: { x: number; y: number }[] = [];
    for (const def of defs) {
      let count = Phaser.Math.Between(def.perVisit[0], def.perVisit[1]);
      count = Math.min(count, MAX_PER_TILE - taken.length);
      if (count <= 0) break;
      const minGap = Math.max(90, ITEM_DISPLAY_H[def.id] * 1.6);
      for (let i = 0; i < count; i++) {
        const pos = this.randomSpawn(screen, taken, minGap, wade);
        taken.push(pos);
        const sprite = this.items.create(pos.x, pos.y, ITEM_TEXTURE[def.id]) as Phaser.Physics.Arcade.Image;
        // Scale the (large) real icon art down to its gatherable on-screen size.
        sprite.setScale(ITEM_DISPLAY_H[def.id] / sprite.height);
        sprite.setData('item', def.id).setDepth(3);
      }
    }
  }

  /** A random point inside the walkable area — clear of solids, out of any wade
   * zone, and (if given) at least `minGap` from every already-taken point so
   * pickups don't overlap. */
  private randomSpawn(
    screen: ScreenDef,
    taken: { x: number; y: number }[] = [],
    minGap = 0,
    wade: Rect[] = [],
  ): { x: number; y: number } {
    const m = 160;
    for (let attempt = 0; attempt < 40; attempt++) {
      const x = Phaser.Math.Between(m, GAME.WIDTH - m);
      const y = Phaser.Math.Between(m, GAME.HEIGHT - m);
      const hitsSolid = screen.solids.some(
        (r) => x > r.x - 32 && x < r.x + r.w + 32 && y > r.y - 32 && y < r.y + r.h + 32,
      );
      const inWade = wade.some((r) => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h);
      const tooClose = taken.some((p) => Phaser.Math.Distance.Between(x, y, p.x, p.y) < minGap);
      if (!hitsSolid && !inWade && !tooClose) return { x, y };
    }
    return { x: GAME.WIDTH / 2, y: GAME.HEIGHT / 2 };
  }

  /** Build a room's visuals (background + label + solid blocks) into a container. */
  private buildRoom(screen: ScreenDef, ox: number, oy: number): Phaser.GameObjects.Container {
    const objects: Phaser.GameObjects.GameObject[] = [];

    // Real background art if its texture is loaded (key = screen.background),
    // otherwise the biome-tinted placeholder.
    const hasArt = this.textures.exists(screen.background);
    const bg = this.add
      .image(0, 0, hasArt ? screen.background : PLACEHOLDER.GROUND)
      .setOrigin(0, 0)
      .setDisplaySize(GAME.WIDTH, GAME.HEIGHT);
    if (!hasArt) bg.setTint(BIOME_TINT[screen.biome]);
    objects.push(bg);

    // Visible solid blocks are only placeholders — when a screen has real
    // background art the obstacles are already painted into it, so drawing the
    // brown boxes on top just covers them. The invisible collision bodies
    // (attachSolids) stay regardless, so collision is unaffected.
    if (!hasArt) {
      for (const r of screen.solids) {
        objects.push(
          this.add
            .image(r.x, r.y, PLACEHOLDER.SOLID)
            .setOrigin(0, 0)
            .setDisplaySize(r.w, r.h),
        );
      }
    }

    // (Wade/shallow zones are depicted by the art; they show as blue overlays
    // only in debug mode — see attachSolids.)

    // Cave mouth — only the placeholder when there's no real art (the tile art
    // depicts it otherwise). Larry walks into the zone to enter the cave.
    if (!hasArt && screen.cave) {
      const c = screen.cave;
      objects.push(this.add.image(c.x, c.y, PLACEHOLDER.CAVE).setOrigin(0, 0).setDisplaySize(c.w, c.h));
      objects.push(
        this.add
          .text(c.x + c.w / 2, c.y + c.h + 8, 'cave', {
            fontFamily: 'monospace',
            fontSize: '32px',
            color: '#d8c0a0',
          })
          .setOrigin(0.5, 0),
      );
    }

    return this.add.container(ox, oy, objects);
  }

  /** Rebuild the static collision bodies for the current (origin) room. */
  private attachSolids(screen: ScreenDef): void {
    this.solidCollider?.destroy();
    this.solids?.destroy(true);
    this.solids = this.physics.add.staticGroup();
    this.solidDebugRects.forEach((r) => r.destroy());
    this.solidDebugRects = [];
    this.wadeDebugRects.forEach((r) => r.destroy());
    this.wadeDebugRects = [];
    this.caveDebugRect?.destroy();
    this.caveDebugRect = undefined;
    this.clearPicker(); // drop preview boxes from the previous room
    // Blue debug overlays for this screen's wade zones.
    for (const w of waterFor(screen.id)?.wade ?? []) {
      this.wadeDebugRects.push(
        this.add
          .rectangle(w.x, w.y, w.w, w.h, 0x2f9bff, 0.28)
          .setOrigin(0, 0)
          .setStrokeStyle(2, 0x2f9bff, 0.9)
          .setDepth(89)
          .setVisible(debug.overlays),
      );
    }
    // Purple debug overlay for the cave-mouth trigger zone.
    if (screen.cave) {
      const c = screen.cave;
      this.caveDebugRect = this.add
        .rectangle(c.x, c.y, c.w, c.h, 0xcc44ff, 0.28)
        .setOrigin(0, 0)
        .setStrokeStyle(2, 0xcc44ff, 0.9)
        .setDepth(89)
        .setVisible(debug.overlays);
    }
    for (const r of screen.solids) {
      // Invisible body; the visible block lives in the room container.
      const body = this.solids
        .create(r.x + r.w / 2, r.y + r.h / 2, PLACEHOLDER.SOLID) as Phaser.Physics.Arcade.Sprite;
      body.setVisible(false).setDisplaySize(r.w, r.h);
      body.refreshBody();
      // Debug overlay so collision zones are visible/tweakable in debug mode.
      this.solidDebugRects.push(
        this.add
          .rectangle(r.x, r.y, r.w, r.h, 0xff3030, 0.3)
          .setOrigin(0, 0)
          .setStrokeStyle(2, 0xff3030, 0.9)
          .setDepth(90)
          .setVisible(debug.overlays),
      );
    }
    this.solidCollider = this.physics.add.collider(this.player, this.solids);
  }

  // --- Interaction -----------------------------------------------------------

  /** Talk to the nearest giver within reach; open the resulting conversation. */
  private tryInteract(): void {
    const npc = this.nearestNpc(170);
    if (!npc) return;
    const character = npc.getData('character') as string;
    const { speaker, bubbles } =
      character === 'Sid' ? talkToSid() : talkToGiver(npc.getData('mission') as MissionId);
    this.openDialogue(speaker, bubbles);
  }

  private nearestNpc(range: number): Phaser.Physics.Arcade.Sprite | null {
    let best: Phaser.Physics.Arcade.Sprite | null = null;
    let bestDist = range;
    for (const obj of this.npcs.getChildren()) {
      const s = obj as Phaser.Physics.Arcade.Sprite;
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, s.x, s.y);
      if (d < bestDist) {
        bestDist = d;
        best = s;
      }
    }
    return best;
  }

  private openDialogue(speaker: string, bubbles: string[]): void {
    this.dialogueOpen = true;
    this.player.freeze(); // stop moving AND drop to idle for the whole conversation
    this.scene.launch('Dialogue', {
      speaker,
      bubbles,
      onDone: () => {
        this.dialogueOpen = false;
        this.updateHud();
      },
    });
  }

  // --- Combat hooks ----------------------------------------------------------

  /**
   * Walking into A1's cave mouth loads the cave (CombatScene). The saber-tooth
   * is only there while the HUNT is active and undefeated; otherwise it's an
   * empty cave you can walk in and back out of. The latch means returning from
   * the cave (where Larry stands on the mouth) doesn't instantly re-enter.
   */
  private checkCaveEntrance(): void {
    if (!this.caveRect) return;
    // Which interior this screen's cave opens into (A1 = saber fight, D3 = drawings
    // cave). Screens without a cave scene keep their zone as decoration only.
    const caveScene = this.currentId === 'A1' ? 'Combat' : this.currentId === 'D3' ? 'Cave' : null;
    if (!caveScene) return;
    const r = this.caveRect;
    const inside =
      this.player.x > r.x && this.player.x < r.x + r.w && this.player.y > r.y && this.player.y < r.y + r.h;
    if (!inside) {
      this.caveArmed = true;
      return;
    }
    if (!this.caveArmed) return;
    this.caveArmed = false;
    (this.player.body as Phaser.Physics.Arcade.Body).stop();
    this.scene.launch(caveScene);
    this.scene.pause(); // the cave scene resumes us when Larry leaves
  }

  /** Ask the Overworld to respawn on its next frame (safe from another scene). */
  requestRespawn(): void {
    this.pendingRespawn = true;
  }

  /** Brief flavour beat, then hand off to the endgame cutscene + choice. */
  private beginEndgame(): void {
    (this.player.body as Phaser.Physics.Arcade.Body).stop();
    this.flashBanner('The air goes strange, just like the day you fell through...', 1900);
    this.time.delayedCall(1900, () => {
      this.scene.stop('UI');
      startEndgame(this);
    });
  }

  /** Respawn at the Settlement with full health, progress kept (Tech Spec §8). */
  private respawnAtSettlement(): void {
    gameState.setHp(gameState.maxHp);
    this.loadScreen(START_SCREEN, START_POS.x, START_POS.y);
    this.flashBanner('You wake at the Settlement, hale and whole.', 4500);
  }

  /** Mammoth down → wool gathered; HUNT completes once the saber-tooth is also done. */
  private onMammothDefeated(): void {
    gameState.mammothDefeated = true;
    gameState.addItem('wool', 1);
    gameState.checkHuntComplete();
    this.flashBanner('The mammoth falls — you gather its wool!', 3500);
    this.updateHud();
    this.updateMusic(); // mammoth gone → back to the overworld theme
  }

  /** Brief centred message (e.g. a kill confirmation or respawn note). */
  private flashBanner(text: string, ms = 2500): void {
    const banner = this.add
      .text(GAME.WIDTH / 2, 160, text, {
        fontFamily: 'monospace',
        fontSize: '32px',
        color: '#ffffff',
        backgroundColor: '#000000aa',
        padding: { x: 16, y: 8 },
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(100);
    this.time.delayedCall(ms, () => banner.destroy());
  }

  // --- Transitions -----------------------------------------------------------

  /** If Larry is pressed against an edge that has an exit, begin a transition. */
  private checkEdgeExit(): void {
    const screen = ScreenRegistry.get(this.currentId);
    const b = this.player.body as Phaser.Physics.Arcade.Body;
    // Use the body's position at the *world boundary* — not body.blocked, which
    // also trips when pressing against interior solids (the C2 blocks).
    const EDGE = 1;
    const at: Partial<Record<Direction, boolean>> = {
      right: this.controls.isDown('right') && b.right >= GAME.WIDTH - EDGE,
      left: this.controls.isDown('left') && b.x <= EDGE,
      down: this.controls.isDown('down') && b.bottom >= GAME.HEIGHT - EDGE,
      up: this.controls.isDown('up') && b.y <= EDGE,
    };
    for (const dir of ['right', 'left', 'down', 'up'] as Direction[]) {
      if (at[dir] && screen.exits.includes(dir) && neighbour(this.currentId, dir)) {
        this.beginTransition(dir);
        return;
      }
    }
  }

  private beginTransition(dir: Direction): void {
    const nextId = neighbour(this.currentId, dir);
    if (!nextId) return;

    this.transitioning = true;
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.stop();
    body.enable = false;
    this.items.clear(true, true); // current room's pickups leave with it
    this.clearNpcs();
    this.enemies.clear(true, true);
    this.clearFish();
    this.caveRect = null;
    this.wadeRects = [];

    const off = DIR_OFFSET[dir];
    const ox = off.x * GAME.WIDTH;
    const oy = off.y * GAME.HEIGHT;

    // Build the incoming room one screen away in the travel direction.
    const nextRoom = this.buildRoom(ScreenRegistry.get(nextId), ox, oy);

    // Where Larry ends up: walking in from the opposite edge of the new room.
    const inset = TRANSITION.ENTRY_INSET;
    const clampX = Phaser.Math.Clamp(this.player.x, inset, GAME.WIDTH - inset);
    const clampY = Phaser.Math.Clamp(this.player.y, inset, GAME.HEIGHT - inset);
    const enterLocal = {
      right: { x: inset, y: clampY },
      left: { x: GAME.WIDTH - inset, y: clampY },
      down: { x: clampX, y: inset },
      up: { x: clampX, y: GAME.HEIGHT - inset },
    }[dir];

    const cam = this.cameras.main;

    this.time.delayedCall(TRANSITION.PAUSE_MS, () => {
      this.tweens.add({
        targets: this.player,
        x: ox + enterLocal.x,
        y: oy + enterLocal.y,
        duration: TRANSITION.SLIDE_MS,
        ease: 'Sine.InOut',
      });
      this.tweens.add({
        targets: cam,
        scrollX: ox,
        scrollY: oy,
        duration: TRANSITION.SLIDE_MS,
        ease: 'Sine.InOut',
        onComplete: () => this.finishTransition(nextId, nextRoom, enterLocal.x, enterLocal.y),
      });
    });
  }

  /** Normalise the new room back to the origin and re-enable play. */
  private finishTransition(
    nextId: ScreenId,
    nextRoom: Phaser.GameObjects.Container,
    px: number,
    py: number,
  ): void {
    this.currentRoom.destroy();
    nextRoom.setPosition(0, 0);
    this.cameras.main.setScroll(0, 0);
    this.player.setPosition(px, py);

    this.currentRoom = nextRoom;
    this.currentId = nextId;
    this.attachSolids(ScreenRegistry.get(nextId));
    this.populateItems(nextId);
    this.populateNpcs(nextId);
    this.populateEnemies(nextId);
    this.populateFish(nextId);
    this.caveRect = ScreenRegistry.get(nextId).cave ?? null;
    this.wadeRects = waterFor(nextId)?.wade ?? [];

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.enable = true;
    body.reset(px, py);

    this.transitioning = false;
    this.updateHud();
    this.updateMusic(); // e.g. crossfade to the boss theme walking into A4
    this.saveGame(); // autosave on screen transition (Tech Spec §8)
  }

  // --- HUD -------------------------------------------------------------------

  private createHud(): void {
    const style = { fontFamily: 'monospace', fontSize: '32px', color: '#ffffff' } as const;
    this.hudLine1 = this.add.text(16, 16, '', style).setScrollFactor(0).setDepth(100);
    // Faint room-id/biome watermark in the centre (debug-only).
    this.roomLabel = this.add
      .text(GAME.WIDTH / 2, GAME.HEIGHT / 2, '', { ...style, fontSize: '64px', align: 'center' })
      .setOrigin(0.5)
      .setAlpha(0.35)
      .setScrollFactor(0)
      .setDepth(2);
    this.controlsHint = this.add
      .text(16, 56, '', { ...style, color: '#c9c9c9' })
      .setScrollFactor(0)
      .setDepth(100);
    this.updateControlsHint();
    // The tile/exits line, centre watermark and controls hint are debug-only.
    this.applyDebugHud(debug.overlays);
    debugEvents.on('toggle', this.applyDebugHud, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => debugEvents.off('toggle', this.applyDebugHud, this));
  }

  private applyDebugHud(on: boolean): void {
    this.hudLine1.setVisible(on);
    this.roomLabel.setVisible(on);
    this.controlsHint.setVisible(on);
    this.npcLabels.forEach((label) => label.setVisible(on));
    this.solidDebugRects.forEach((r) => r.setVisible(on));
    this.wadeDebugRects.forEach((r) => r.setVisible(on));
    this.caveDebugRect?.setVisible(on);
  }

  /**
   * Debug collision picker (debug mode only): **click-and-drag** a box over an
   * obstacle. On release it's drawn and logged as a ready-to-paste `{ x, y, w, h }`
   * rect. Press **T** to switch between authoring SOLID zones (green) and WADE
   * zones (cyan). Right-click deletes; Enter prints the screen's boxes (solids and
   * wade grouped separately).
   */
  private installSolidPicker(): void {
    this.input.mouse?.disableContextMenu(); // so right-click can mean "undo"
    this.input.keyboard?.on('keydown-ENTER', () => this.dumpPicks());
    // Also callable from the browser console (works even when the console, not
    // the game canvas, has keyboard focus): type `dumpZones()`.
    (window as unknown as { dumpZones?: () => void }).dumpZones = () => this.dumpPicks();
    this.input.keyboard?.on('keydown-T', () => {
      if (!debug.overlays) return;
      const order: PickMode[] = ['solid', 'wade', 'cave'];
      this.pickMode = order[(order.indexOf(this.pickMode) + 1) % order.length];
      this.flashBanner(`picker: ${this.pickMode.toUpperCase()} zones`, 1200);
    });

    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (!debug.overlays) return;
      if (p.rightButtonDown()) {
        this.undoPick(p);
        return;
      }
      const c = this.pickColor();
      this.dragStart = { x: Math.round(p.worldX), y: Math.round(p.worldY) };
      this.dragPreview = this.add
        .rectangle(this.dragStart.x, this.dragStart.y, 1, 1, c, 0.2)
        .setOrigin(0, 0)
        .setStrokeStyle(2, c, 0.9)
        .setDepth(92);
    });

    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.dragStart || !this.dragPreview) return;
      const r = this.rectFrom(this.dragStart, p);
      this.dragPreview.setPosition(r.x, r.y).setSize(r.w, r.h);
    });

    const finish = (p: Phaser.Input.Pointer): void => this.finishDrag(p);
    this.input.on('pointerup', finish);
    this.input.on('pointerupoutside', finish);
  }

  /** Colour of the current picker mode: green = solid, cyan = wade, purple = cave. */
  private pickColor(): number {
    if (this.pickMode === 'wade') return 0x2f9bff;
    if (this.pickMode === 'cave') return 0xcc44ff;
    return 0x00ff66;
  }

  /** Finalise a drag: draw + log the box (ignoring tiny/stray drags). */
  private finishDrag(p: Phaser.Input.Pointer): void {
    if (!this.dragStart) return;
    const r = this.rectFrom(this.dragStart, p);
    this.dragStart = null;
    this.dragPreview?.destroy();
    this.dragPreview = undefined;
    if (r.w < 6 || r.h < 6) return; // ignore stray clicks / tiny drags
    const c = this.pickColor();
    const rect = this.add
      .rectangle(r.x, r.y, r.w, r.h, c, 0.2)
      .setOrigin(0, 0)
      .setStrokeStyle(2, c, 0.9)
      .setDepth(91);
    this.pickedRects.push({ r: rect, mode: this.pickMode });
    // eslint-disable-next-line no-console
    console.log(`[${this.pickMode}] ${this.currentId}:  { x: ${r.x}, y: ${r.y}, w: ${r.w}, h: ${r.h} },`);
  }

  /** Normalise a drag (start → current pointer) into a top-left rect in world px. */
  private rectFrom(a: { x: number; y: number }, p: Phaser.Input.Pointer): { x: number; y: number; w: number; h: number } {
    const bx = Math.round(p.worldX);
    const by = Math.round(p.worldY);
    return { x: Math.min(a.x, bx), y: Math.min(a.y, by), w: Math.abs(bx - a.x), h: Math.abs(by - a.y) };
  }

  /** Right-click: cancel an in-progress drag; else delete the box under the
   * cursor (topmost); else remove the most recent box. */
  private undoPick(p: Phaser.Input.Pointer): void {
    if (this.dragStart) {
      this.dragStart = null;
      this.dragPreview?.destroy();
      this.dragPreview = undefined;
      return;
    }
    const x = Math.round(p.worldX);
    const y = Math.round(p.worldY);
    for (let i = this.pickedRects.length - 1; i >= 0; i--) {
      const { r } = this.pickedRects[i];
      if (x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height) {
        r.destroy();
        this.pickedRects.splice(i, 1);
        // eslint-disable-next-line no-console
        console.log(`[picker] ${this.currentId}: deleted the box under the cursor (${this.pickedRects.length} left)`);
        return;
      }
    }
    const last = this.pickedRects.pop();
    last?.r.destroy();
    // eslint-disable-next-line no-console
    if (last) console.log(`[picker] ${this.currentId}: undid last box (${this.pickedRects.length} left)`);
  }

  /** Enter (or console `dumpZones()`): print this screen's boxes, solids and wade
   * zones grouped separately. */
  private dumpPicks(): void {
    if (this.pickedRects.length === 0) {
      // eslint-disable-next-line no-console
      console.log(`[picker] ${this.currentId}: no boxes drawn on this screen yet.`);
      return;
    }
    const dump = (mode: PickMode): void => {
      const group = this.pickedRects.filter((p) => p.mode === mode);
      if (group.length === 0) return;
      const lines = group
        .map(({ r }) => `      { x: ${Math.round(r.x)}, y: ${Math.round(r.y)}, w: ${Math.round(r.width)}, h: ${Math.round(r.height)} },`)
        .join('\n');
      // eslint-disable-next-line no-console
      console.log(`[${mode}] ${this.currentId} — ${group.length} box(es):\n${lines}`);
    };
    dump('solid');
    dump('wade');
    dump('cave');
  }

  /** Clear the picker's in-progress drag + preview boxes (on room change). */
  private clearPicker(): void {
    this.pickedRects.forEach((p) => p.r.destroy());
    this.pickedRects = [];
    this.dragPreview?.destroy();
    this.dragPreview = undefined;
    this.dragStart = null;
  }

  /** Show only the mappings for the device in use — gamepad if one is connected,
   * otherwise keyboard (re-checked each frame so hot-plug swaps it live). */
  private updateControlsHint(): void {
    const pad = this.controls.hasPad();
    if (pad === this.hintPad) return;
    this.hintPad = pad;
    this.controlsHint.setText(
      pad
        ? 'Stick/D-pad: move   A: interact   B: attack'
        : 'Arrows: move   Z: interact   X: attack',
    );
  }

  private updateHud(): void {
    const screen = ScreenRegistry.get(this.currentId);
    this.hudLine1.setText(`${screen.id} (${screen.biome})   exits: ${screen.exits.join(', ')}`);
    this.roomLabel.setText(`${screen.id}\n${screen.biome}`);
  }
}
