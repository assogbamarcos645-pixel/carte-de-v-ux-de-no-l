/**
 * Synthétiseur de boîte à musique douce (Web Audio API) — aucun fichier audio externe.
 * Joue un air de carillons cristallins inspiré des fêtes de Noël.
 */

interface NoteStep {
  freq: number;
  duration: number;
  chord?: number[];
}

// Douce mélodie inspirée de "We Wish You a Merry Christmas" & accords hivernaux chaleureux
const MELODY: NoteStep[] = [
  { freq: 392.0, duration: 0.48, chord: [196.0, 293.66] }, // G4
  { freq: 523.25, duration: 0.48 }, // C5
  { freq: 523.25, duration: 0.24 }, // C5
  { freq: 587.33, duration: 0.24 }, // D5
  { freq: 523.25, duration: 0.24 }, // C5
  { freq: 493.88, duration: 0.24 }, // B4
  { freq: 440.0, duration: 0.48, chord: [220.0, 261.63] }, // A4
  { freq: 440.0, duration: 0.48 }, // A4
  { freq: 440.0, duration: 0.48 }, // A4

  { freq: 587.33, duration: 0.48, chord: [196.0, 293.66] }, // D5
  { freq: 587.33, duration: 0.24 }, // D5
  { freq: 659.25, duration: 0.24 }, // E5
  { freq: 587.33, duration: 0.24 }, // D5
  { freq: 523.25, duration: 0.24 }, // C5
  { freq: 493.88, duration: 0.48, chord: [196.0, 246.94] }, // B4
  { freq: 392.0, duration: 0.48 }, // G4
  { freq: 392.0, duration: 0.48 }, // G4

  { freq: 659.25, duration: 0.48, chord: [261.63, 329.63] }, // E5
  { freq: 659.25, duration: 0.24 }, // E5
  { freq: 698.46, duration: 0.24 }, // F5
  { freq: 659.25, duration: 0.24 }, // E5
  { freq: 587.33, duration: 0.24 }, // D5
  { freq: 523.25, duration: 0.48, chord: [220.0, 261.63] }, // C5
  { freq: 440.0, duration: 0.48 }, // A4
  { freq: 392.0, duration: 0.24 }, // G4
  { freq: 392.0, duration: 0.24 }, // G4

  { freq: 440.0, duration: 0.48, chord: [174.61, 261.63] }, // A4
  { freq: 587.33, duration: 0.48, chord: [196.0, 293.66] }, // D5
  { freq: 493.88, duration: 0.48 }, // B4
  { freq: 523.25, duration: 1.35, chord: [261.63, 329.63, 392.0] }, // C5
];

class ChimePlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timerId: number | null = null;
  private stepIndex = 0;
  private playing = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.085;
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private playBell(freq: number, startTime: number, duration: number, volume = 1) {
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, startTime);

    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(freq * 2, startTime);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.14, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.32 * volume, startTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration * 1.9);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + duration * 2);
    overtone.stop(startTime + duration * 2);
  }

  private scheduleNext = () => {
    if (!this.playing || !this.ctx) return;

    const step = MELODY[this.stepIndex];
    const now = this.ctx.currentTime + 0.02;

    this.playBell(step.freq, now, step.duration, 1);
    if (step.chord) {
      step.chord.forEach((f) => this.playBell(f, now, step.duration * 2.1, 0.34));
    }

    this.stepIndex = (this.stepIndex + 1) % MELODY.length;
    const extraPause = this.stepIndex === 0 ? 1100 : 0;
    this.timerId = window.setTimeout(
      this.scheduleNext,
      step.duration * 1000 + extraPause
    );
  };

  async start(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }
    if (this.playing) return true;
    this.playing = true;
    this.stepIndex = 0;
    this.scheduleNext();
    return true;
  }

  stop() {
    this.playing = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  isPlaying(): boolean {
    return this.playing;
  }

  /** Petit tintement festif unique lors de l'ouverture de l'enveloppe */
  playSparkleChime() {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== "running") return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const base = ctx.currentTime + 0.02;
    notes.forEach((freq, idx) => {
      this.playBell(freq, base + idx * 0.09, 0.9, 0.55);
    });
  }
}

export const chimePlayer = new ChimePlayer();
