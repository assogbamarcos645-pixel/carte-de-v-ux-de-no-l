/**
 * Synthétiseur festif de Noël (Web Audio API) — zéro fichier audio externe.
 * Propose 3 mélodies cultes (Jingle Bells, We Wish You a Merry Christmas, Douce Nuit)
 * avec changement fluide en direct et démarrage automatique.
 */

export type MelodyId = "jingle" | "merry" | "silent";

interface NoteStep {
  freq: number;
  duration: number;
  chord?: number[];
}

const JINGLE_BELLS: NoteStep[] = [
  { freq: 659.25, duration: 0.24, chord: [261.63, 329.63] }, // E5
  { freq: 659.25, duration: 0.24 },
  { freq: 659.25, duration: 0.48 },
  { freq: 659.25, duration: 0.24, chord: [261.63, 392.0] },
  { freq: 659.25, duration: 0.24 },
  { freq: 659.25, duration: 0.48 },
  { freq: 659.25, duration: 0.24, chord: [261.63, 329.63] },
  { freq: 783.99, duration: 0.24 }, // G5
  { freq: 523.25, duration: 0.34 }, // C5
  { freq: 587.33, duration: 0.14 }, // D5
  { freq: 659.25, duration: 0.85, chord: [261.63, 329.63, 392.0] },

  { freq: 698.46, duration: 0.24, chord: [349.23, 440.0] }, // F5
  { freq: 698.46, duration: 0.24 },
  { freq: 698.46, duration: 0.34 },
  { freq: 698.46, duration: 0.14 },
  { freq: 698.46, duration: 0.24, chord: [261.63, 329.63] },
  { freq: 659.25, duration: 0.24 },
  { freq: 659.25, duration: 0.24 },
  { freq: 659.25, duration: 0.24 },
  { freq: 783.99, duration: 0.24, chord: [196.0, 293.66] },
  { freq: 783.99, duration: 0.24 },
  { freq: 698.46, duration: 0.24 },
  { freq: 587.33, duration: 0.24 },
  { freq: 523.25, duration: 0.92, chord: [261.63, 329.63, 392.0] },
];

const MERRY_CHRISTMAS: NoteStep[] = [
  { freq: 392.0, duration: 0.36, chord: [196.0, 293.66] }, // G4
  { freq: 523.25, duration: 0.36 }, // C5
  { freq: 523.25, duration: 0.18 },
  { freq: 587.33, duration: 0.18 }, // D5
  { freq: 523.25, duration: 0.18 },
  { freq: 493.88, duration: 0.18 }, // B4
  { freq: 440.0, duration: 0.36, chord: [220.0, 261.63] }, // A4
  { freq: 440.0, duration: 0.36 },
  { freq: 440.0, duration: 0.36 },

  { freq: 587.33, duration: 0.36, chord: [196.0, 293.66] }, // D5
  { freq: 587.33, duration: 0.18 },
  { freq: 659.25, duration: 0.18 }, // E5
  { freq: 587.33, duration: 0.18 },
  { freq: 523.25, duration: 0.18 }, // C5
  { freq: 493.88, duration: 0.36, chord: [196.0, 246.94] }, // B4
  { freq: 392.0, duration: 0.36 }, // G4
  { freq: 392.0, duration: 0.36 },

  { freq: 659.25, duration: 0.36, chord: [261.63, 329.63] }, // E5
  { freq: 659.25, duration: 0.18 },
  { freq: 698.46, duration: 0.18 }, // F5
  { freq: 659.25, duration: 0.18 },
  { freq: 587.33, duration: 0.18 }, // D5
  { freq: 523.25, duration: 0.36, chord: [220.0, 261.63] }, // C5
  { freq: 440.0, duration: 0.36 }, // A4
  { freq: 392.0, duration: 0.18 }, // G4
  { freq: 392.0, duration: 0.18 },
  { freq: 440.0, duration: 0.36, chord: [174.61, 261.63] }, // A4
  { freq: 587.33, duration: 0.36, chord: [196.0, 293.66] }, // D5
  { freq: 493.88, duration: 0.36 }, // B4
  { freq: 523.25, duration: 0.95, chord: [261.63, 329.63, 392.0] }, // C5
];

const SILENT_NIGHT: NoteStep[] = [
  { freq: 392.0, duration: 0.56, chord: [261.63, 329.63] }, // G4
  { freq: 440.0, duration: 0.22 }, // A4
  { freq: 392.0, duration: 0.38 }, // G4
  { freq: 329.63, duration: 0.85, chord: [196.0, 261.63] }, // E4

  { freq: 392.0, duration: 0.56, chord: [261.63, 329.63] }, // G4
  { freq: 440.0, duration: 0.22 }, // A4
  { freq: 392.0, duration: 0.38 }, // G4
  { freq: 329.63, duration: 0.85, chord: [196.0, 261.63] }, // E4

  { freq: 587.33, duration: 0.65, chord: [196.0, 293.66] }, // D5
  { freq: 587.33, duration: 0.34 }, // D5
  { freq: 493.88, duration: 0.85, chord: [196.0, 246.94] }, // B4

  { freq: 523.25, duration: 0.65, chord: [261.63, 329.63] }, // C5
  { freq: 523.25, duration: 0.34 }, // C5
  { freq: 392.0, duration: 0.95, chord: [196.0, 261.63, 329.63] }, // G4
];

const MELODIES: Record<MelodyId, NoteStep[]> = {
  jingle: JINGLE_BELLS,
  merry: MERRY_CHRISTMAS,
  silent: SILENT_NIGHT,
};

class ChimePlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timerId: number | null = null;
  private stepIndex = 0;
  private playing = false;
  private melodyId: MelodyId = "jingle";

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

    const melody = MELODIES[this.melodyId];
    const step = melody[this.stepIndex % melody.length];
    const now = this.ctx.currentTime + 0.02;

    this.playBell(step.freq, now, step.duration, 1);
    if (step.chord) {
      step.chord.forEach((f) => this.playBell(f, now, step.duration * 2.0, 0.34));
    }

    this.stepIndex = (this.stepIndex + 1) % melody.length;
    const extraPause = this.stepIndex === 0 ? 850 : 0;
    this.timerId = window.setTimeout(
      this.scheduleNext,
      step.duration * 1000 + extraPause
    );
  };

  /**
   * Change la mélodie active ; si la musique tourne déjà, redémarre aussitôt le nouvel air.
   */
  setMelody(next: MelodyId) {
    if (this.melodyId === next) return;
    this.melodyId = next;
    this.stepIndex = 0;
    if (this.playing) {
      if (this.timerId !== null) {
        window.clearTimeout(this.timerId);
        this.timerId = null;
      }
      this.scheduleNext();
    }
  }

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
