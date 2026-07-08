import Phaser from 'phaser';
import { MUSIC } from '../config/assetManifest';

/**
 * Context-driven background music (roadmap M11). One looping/one-shot track plays
 * at a time; switching context crossfades to the new track. Unlike the SFX layer
 * (which uses its own Web Audio context), this drives Phaser's sound manager so
 * tracks are loaded through the asset manifest.
 *
 * Scenes never touch sounds directly — they call `music.play('overworld')` etc.
 * and the manager reconciles: same track → no-op, different track → crossfade.
 *
 * Context rules (wired at the call sites):
 *   intro cutscene            → intro (one-shot)
 *   Overworld (most screens)  → overworld
 *   Overworld A4 w/ mammoth   → boss
 *   Combat cave w/ saber      → boss   · empty cave → cave
 *   Credits                   → credits (one-shot)
 *
 * Autoplay: browsers block audio until a user gesture. Phaser queues any track
 * played while the sound manager is "locked" and starts it on the first key
 * press (which, for the intro, is the same press that advances the cutscene).
 */

export type MusicTrack = 'intro' | 'overworld' | 'cave' | 'boss' | 'credits';

interface TrackDef {
  key: string;
  loop: boolean;
  /** Target volume when audible (each track is mastered a little differently). */
  volume: number;
}

const TRACKS: Record<MusicTrack, TrackDef> = {
  intro: { key: MUSIC.INTRO, loop: false, volume: 0.6 },
  overworld: { key: MUSIC.OVERWORLD, loop: true, volume: 0.45 },
  cave: { key: MUSIC.CAVE, loop: true, volume: 0.4 },
  boss: { key: MUSIC.BOSS, loop: true, volume: 0.55 },
  credits: { key: MUSIC.CREDITS, loop: false, volume: 0.6 },
};

/** Crossfade / fade duration in ms. */
const FADE_MS = 900;
/** Persisted mute flag (survives New Game / save wipes — it's a device setting). */
const MUTE_STORAGE_KEY = 'larry-audio-muted-v1';

/** A Phaser sound with the volume controls the base type doesn't expose. */
type VolSound = Phaser.Sound.BaseSound & {
  volume: number;
  setVolume(value: number): Phaser.Sound.BaseSound;
};

class MusicManager {
  private sound?: Phaser.Sound.BaseSoundManager;
  private sounds = new Map<MusicTrack, VolSound>();
  private current?: VolSound;
  private currentTrack?: MusicTrack;
  private muted = false;
  /** Active fade timers keyed by the sound they animate (so we can cancel). */
  private fades = new Map<VolSound, number>();
  private muteKeyBound = false;

  /** Hook the manager up to the game's sound system (call once, in Preload). */
  attach(sound: Phaser.Sound.BaseSoundManager): void {
    this.sound = sound;
    this.muted = this.loadMuted();
    this.bindMuteKey();
    // Browsers block audio until the first user gesture. Rather than trust
    // Phaser's locked-sound queue (which can start a track silently after our
    // pre-unlock volume fade), cleanly restart the intended track on unlock.
    if (sound.locked) {
      sound.once(Phaser.Sound.Events.UNLOCKED, () => this.restartCurrent());
    }
  }

  /** Re-issue the current track from scratch (used once audio unlocks). */
  private restartCurrent(): void {
    const track = this.currentTrack;
    if (!track) return;
    this.current = undefined;
    this.currentTrack = undefined; // force play() past its same-track no-op guard
    this.play(track);
  }

  /** Switch to `track`, crossfading from whatever is playing. Same track = no-op. */
  play(track: MusicTrack): void {
    if (!this.sound) return;
    if (this.currentTrack === track && this.current?.isPlaying) return;

    if (this.current) this.fadeOutAndStop(this.current);

    const def = TRACKS[track];
    if (!this.sound.game.cache.audio.exists(def.key)) return; // track not loaded — stay silent

    const snd = this.getSound(track);
    this.current = snd;
    this.currentTrack = track;

    if (snd.isPlaying) snd.stop();
    snd.play({ loop: def.loop });
    snd.setVolume(0);
    this.fadeTo(snd, this.muted ? 0 : def.volume);
  }

  /** Fade out and stop whatever is playing (e.g. entering the endgame beat). */
  stop(): void {
    if (this.current) this.fadeOutAndStop(this.current);
    this.current = undefined;
    this.currentTrack = undefined;
  }

  /** Toggle mute (bound to the M key); persisted as a device setting. */
  toggleMute(): void {
    this.muted = !this.muted;
    this.saveMuted();
    if (this.current && this.currentTrack) {
      this.fadeTo(this.current, this.muted ? 0 : TRACKS[this.currentTrack].volume, 250);
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  // --- internals -------------------------------------------------------------

  private getSound(track: MusicTrack): VolSound {
    let snd = this.sounds.get(track);
    if (!snd) {
      snd = this.sound!.add(TRACKS[track].key) as VolSound;
      this.sounds.set(track, snd);
    }
    return snd;
  }

  private fadeOutAndStop(snd: VolSound): void {
    this.fadeTo(snd, 0, FADE_MS, () => snd.stop());
  }

  /** Manually animate a sound's volume (decoupled from any scene's tweens). */
  private fadeTo(snd: VolSound, to: number, ms = FADE_MS, onDone?: () => void): void {
    this.clearFade(snd);
    const from = snd.volume;
    if (ms <= 0 || from === to) {
      snd.setVolume(to);
      onDone?.();
      return;
    }
    const start = performance.now();
    const id = window.setInterval(() => {
      const t = Math.min(1, (performance.now() - start) / ms);
      snd.setVolume(from + (to - from) * t);
      if (t >= 1) {
        this.clearFade(snd);
        onDone?.();
      }
    }, 30);
    this.fades.set(snd, id);
  }

  private clearFade(snd: VolSound): void {
    const id = this.fades.get(snd);
    if (id !== undefined) {
      window.clearInterval(id);
      this.fades.delete(snd);
    }
  }

  private bindMuteKey(): void {
    if (this.muteKeyBound) return;
    this.muteKeyBound = true;
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyM') this.toggleMute();
    });
  }

  private loadMuted(): boolean {
    try {
      return localStorage.getItem(MUTE_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  }

  private saveMuted(): void {
    try {
      localStorage.setItem(MUTE_STORAGE_KEY, this.muted ? '1' : '0');
    } catch {
      /* storage unavailable — mute just won't persist */
    }
  }
}

export const music = new MusicManager();
