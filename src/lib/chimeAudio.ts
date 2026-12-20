/**
 * Synthétiseur festif de Noël (Web Audio API) — zéro fichier externe.
 * Joue un air joyeux type boîte à musique / grelots de Noël (Jingle Bells + We Wish You a Merry Christmas).
 * Gère le démarrage automatique dès le chargement ou au premier contact utilisateur (mobile/desktop).
 */

interface NoteStep {
  freq: number;
  duration: number;
  chord?: number[];
}

// Mélodie joyeuse et entraînante : Jingle Bells + We Wish You a Merry Christmas
const MELODY: NoteStep[] = [
  // Jingle Bells (refrain joyeux)
  { freq: 659.25, duration: 0.24, chord: [261.63, 329.63] }, // E5
  { freq: 659.25, duration: 0.24 }, // E5
  { freq: 659.25, duration: 0.48 }, // E5
  { freq: 659.25, duration: 0.24, chord: [261.63, 392.0] }, // E5
  { freq: 659.25, duration: 0.24 }, // E5
  { freq: 659.25, duration: 0.48 }, // E5
  { freq: 659.25, duration: 0.24, chord: [261.63, 329.63] }, // E5
  { freq: 783.99, duration: 0.24 }, // G5
  { freq: 523.25, duration: 0.34 }, // C5
  { freq: 587.33, duration: 0.14 }, // D5
  { freq: 659.25, duration: 0.85, chord: [261.63, 329.63, 392.0] }, // E5

  { freq: 698.46, duration: 0.24, chord: [349.23, 440.0] }, // F5
  { freq: 698.46, duration: 0.24 }, // F5
  { freq: 698.46, duration: 0.34 }, // F5
  { freq: 698.46, duration: 0.14 }, // F5
  { freq: 698.46, duration: 0.24, chord: [261.63, 329.63] }, // F5
  { freq: 659.25, duration: 0.24 }, // E5
  { freq: 659.25, duration: 0.24 }, // E5
  { freq: 659.25, duration: 0.24 }, // E5
  { freq: 659.25, duration: 0.24, chord: [293.66, 392.0] }, // E5
  { freq: 587.33, duration: 0.24 }, // D5
  { freq: 587.33, duration: 0.24 }, // D5
  { freq: 659.25, duration: 0.24 }, // E5
  { freq: 587.33, duration: 0.46 }, // D5
  { freq: 783.99, duration: 0.56, chord: [196.0, 293.66] }, // G5

  // Deuxième phrase joyeuse
  { freq: 659.25, duration: 0.24, chord: [261.63, 329.63] }, // E5
  { freq: 659.25, duration: 0.24 }, // E5
  { freq: 659.25, duration: 0.48 }, // E5
  { freq: 659.25, duration: 0.24, chord: [261.63, 392.0] }, // E5
  { freq: 659.25, duration: 0.24 }, // E5
  { freq: 659.25, duration: 0.48 }, // E5
  { freq: 659.25, duration: 0.24, chord: [261.63, 329.63] }, // E5
  { freq: 783.99, duration: 0.24 }, // G5
  { freq: 523.25, duration: 0.34 }, // C5
  { freq: 587.33, duration: 0.14 }, // D5
  { freq: 659.25, duration: 0.85, chord: [261.63, 329.63, 392.0] }, // E5

  { freq: 698.46, duration: 0.24, chord: [349.23, 440.0] }, // F5
  { freq: 698.46, duration: 0.24 }, // F5
  { freq: 698.46, duration: 0.34 }, // F5
  { freq: 698.46, duration: 0.14 }, // F5
  { freq: 698.46, duration: 0.24, chord: [261.63, 329.63] }, // F5
  { freq: 659.25, duration: 0.24 }, // E5
  { freq: 659.25, duration: 0.24 }, // E5
  { freq: 659.25, duration: 0.24 }, // E5
  { freq: 783.99, duration: 0.24, chord: [196.0, 293.66] }, // G5
  { freq: 783.99, duration: 0.24 }, // G5
  { freq: 698.46, duration: 0.24 }, // F5
  { freq: 587.33, duration: 0.24 }, // D5
  { freq: 523.25, duration: 0.95, chord: [261.63, 329.63, 392.0] }, // C5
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
      this.masterGain.gain.value = 0.095;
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
    overtoneGain.gain.setValueAtTime(0.18, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.32 * volume, startTime + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration * 1.85);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + duration * 1.9);
    overtone.stop(startTime + duration * 1.9);
  }

  private scheduleNext = () => {
    if (!this.playing || !this.ctx || this.ctx.state !== "running") return;

    const step = MELODY[this.stepIndex];
    const now = this.ctx.currentTime + 0.02;

    this.playBell(step.freq, now, step.duration, 1);
    if (step.chord) {
      step.chord.forEach((f) => this.playBell(f, now, step.duration * 2.0, 0.34));
    }

    this.stepIndex = (this.stepIndex + 1) % MELODY.length;
    const extraPause = this.stepIndex === 0 ? 900 : 0;
    this.timerId = window.setTimeout(
      this.scheduleNext,
      step.duration * 1000 + extraPause
    );
  };

  /**
   * Tente de démarrer la musique. Retourne true uniquement si AudioContext est bien "running".
   */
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
    if (ctx.state !== "running") return false;
    if (this.playing) return true;
    this.playing = true;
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

  /** Petit arpège magique lors de l'ouverture du cadeau ou du lancer de confettis */
  playSparkleChime() {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== "running") return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    const base = ctx.currentTime + 0.015;
    notes.forEach((freq, idx) => {
      this.playBell(freq, base + idx * 0.065, 0.75, 0.55);
    });
  }
}

export const chimePlayer = new ChimePlayer();
