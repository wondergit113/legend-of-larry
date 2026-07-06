/**
 * Chiptune-style sound effects, synthesised on the fly with the Web Audio API —
 * no files to ship. Each effect is built from two primitives: `tone` (an
 * oscillator with an ADSR-ish envelope and optional pitch sweep + vibrato) and
 * `noise` (a filtered white-noise burst, for impacts). Effects layer/sequence
 * these to get a deliberate 16-bit feel rather than a single flat blip.
 *
 * The AudioContext is created lazily on the first play (which happens after a
 * key press, satisfying browser autoplay rules) and everything routes through a
 * master gain so overall loudness is tunable in one place. If audio is
 * unavailable the whole thing degrades to silence, never a crash.
 *
 * Real recorded/exported SFX can still replace these later by loading them
 * through the asset manifest and swapping the call sites — the public method
 * names (collect/hit/damage/heal/blipText/confirm/missionComplete) are the
 * stable contract systems call.
 */

type Wave = OscillatorType;

interface ToneOpts {
  freq: number;
  dur: number;
  type?: Wave;
  gain?: number;
  /** Start offset from "now", in seconds (for sequencing). */
  when?: number;
  /** Glide the pitch to this frequency across the note (chiptune sweep). */
  sweepTo?: number;
  /** Fade-in time in seconds (a click-free attack). */
  attack?: number;
  /** Vibrato depth in Hz (0 = none). */
  vibrato?: number;
}

interface NoiseOpts {
  dur: number;
  gain?: number;
  when?: number;
  filter?: BiquadFilterType;
  freq?: number;
  sweepTo?: number;
}

class Sfx {
  private ctx?: AudioContext;
  private master?: GainNode;
  private enabled = true;

  /** Lazily create (and resume) the audio context + master bus. */
  private ac(): AudioContext | null {
    if (!this.enabled) return null;
    try {
      if (!this.ctx) {
        this.ctx = new AudioContext();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.5;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return this.ctx;
    } catch {
      this.enabled = false;
      return null;
    }
  }

  /** One enveloped oscillator note (optionally swept / vibrato'd). */
  private tone(o: ToneOpts): void {
    const ctx = this.ac();
    if (!ctx || !this.master) return;
    const { freq, dur, type = 'square', gain = 0.14, when = 0, sweepTo, attack = 0.005, vibrato } = o;
    const t0 = ctx.currentTime + when;

    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (sweepTo) osc.frequency.exponentialRampToValueAtTime(Math.max(1, sweepTo), t0 + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    osc.connect(g).connect(this.master);

    // Optional vibrato via a small LFO on the oscillator frequency.
    if (vibrato) {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 7;
      lfoGain.gain.value = vibrato;
      lfo.connect(lfoGain).connect(osc.frequency);
      lfo.start(t0);
      lfo.stop(t0 + dur + 0.02);
    }

    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  /** A short filtered white-noise burst — the body of an impact/hurt sound. */
  private noise(o: NoiseOpts): void {
    const ctx = this.ac();
    if (!ctx || !this.master) return;
    const { dur, gain = 0.14, when = 0, filter = 'lowpass', freq = 1500, sweepTo } = o;
    const t0 = ctx.currentTime + when;

    const frames = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1;

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const biquad = ctx.createBiquadFilter();
    biquad.type = filter;
    biquad.frequency.setValueAtTime(freq, t0);
    if (sweepTo) biquad.frequency.exponentialRampToValueAtTime(Math.max(1, sweepTo), t0 + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    src.connect(biquad).connect(g).connect(this.master);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  }

  // --- Effects ---------------------------------------------------------------

  /** Item pickup: a bright two-note "coin" flick. */
  collect(): void {
    this.tone({ freq: 988, dur: 0.07, type: 'square', gain: 0.12 }); // B5
    this.tone({ freq: 1319, dur: 0.1, type: 'square', gain: 0.12, when: 0.06 }); // E6
  }

  /** Landing an attack on an enemy: a filtered noise smack + low thud. */
  hit(): void {
    this.noise({ dur: 0.08, gain: 0.13, filter: 'lowpass', freq: 2600, sweepTo: 400 });
    this.tone({ freq: 190, dur: 0.09, type: 'square', gain: 0.1, sweepTo: 90 });
  }

  /** Larry taking damage: a harsh downward sawtooth with an airy noise layer. */
  damage(): void {
    this.tone({ freq: 320, dur: 0.24, type: 'sawtooth', gain: 0.14, sweepTo: 80 });
    this.noise({ dur: 0.16, gain: 0.07, filter: 'highpass', freq: 700 });
  }

  /** Catching a fish: a watery "bloop" that rises, then a bright sparkle. */
  fishCatch(): void {
    this.tone({ freq: 300, dur: 0.14, type: 'sine', gain: 0.13, sweepTo: 720 }); // rising bloop
    this.noise({ dur: 0.07, gain: 0.05, filter: 'bandpass', freq: 1800 }); // little splash
    this.tone({ freq: 1175, dur: 0.12, type: 'triangle', gain: 0.09, when: 0.12 }); // sparkle
  }

  /** Eat/heal (a cooked meal): a warm ascending sine arpeggio + shimmer. */
  heal(): void {
    const notes = [523, 659, 784]; // C5–E5–G5 major triad
    notes.forEach((f, i) =>
      this.tone({ freq: f, dur: 0.18, type: 'sine', gain: 0.12, when: i * 0.08, attack: 0.02 }),
    );
    this.tone({ freq: 1046, dur: 0.22, type: 'triangle', gain: 0.06, when: 0.24 }); // C6 shimmer
  }

  /** Dialogue typewriter blip: tiny, quiet, slightly pitch-varied so it isn't monotone. */
  blipText(): void {
    this.tone({ freq: 460 + Math.random() * 140, dur: 0.03, type: 'square', gain: 0.045 });
  }

  /** Menu/confirm: a crisp two-note rise. */
  confirm(): void {
    this.tone({ freq: 660, dur: 0.06, type: 'square', gain: 0.1 }); // E5
    this.tone({ freq: 990, dur: 0.1, type: 'square', gain: 0.1, when: 0.05 }); // B5
  }

  /** Mission complete (also "fire lit"): a little ascending fanfare jingle. */
  missionComplete(): void {
    const seq = [523, 659, 784, 1046]; // C5–E5–G5–C6
    seq.forEach((f, i) => this.tone({ freq: f, dur: 0.15, type: 'square', gain: 0.12, when: i * 0.09 }));
    // Held final note a fifth up, with a touch of vibrato, to ring it out.
    this.tone({ freq: 1568, dur: 0.34, type: 'triangle', gain: 0.09, when: seq.length * 0.09, vibrato: 12 }); // G6
  }
}

export const sfx = new Sfx();
