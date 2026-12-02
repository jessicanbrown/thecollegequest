// Web Audio API 8-bit chiptune sound synthesizer for The College Quest

class RetroAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (!this.muted) {
      this.playClick();
    }
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'square',
    volume = 0.08,
    delaySec = 0,
    endFreq?: number
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + durationSec);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.01);
  }

  public playClick(): void {
    this.playTone(680, 0.045, 'square', 0.05);
  }

  public playPurchase(): void {
    this.playTone(587.33, 0.06, 'square', 0.06, 0);
    this.playTone(880, 0.1, 'square', 0.06, 0.055);
  }

  public playSemesterPass(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.11, 'square', 0.07, idx * 0.085);
    });
  }

  public playBadEvent(): void {
    this.playTone(220, 0.14, 'sawtooth', 0.07, 0, 140);
    this.playTone(150, 0.22, 'sawtooth', 0.07, 0.14, 95);
  }

  public playJump(): void {
    this.playTone(280, 0.11, 'square', 0.06, 0, 620);
  }

  public playCollect(): void {
    this.playTone(740, 0.05, 'square', 0.06, 0);
    this.playTone(987.77, 0.09, 'square', 0.06, 0.05);
  }

  public playCrash(): void {
    this.playTone(140, 0.25, 'sawtooth', 0.09, 0, 55);
  }

  public playVictoryFanfare(): void {
    const melody = [
      { f: 523.25, d: 0.1, t: 0 },
      { f: 659.25, d: 0.1, t: 0.11 },
      { f: 783.99, d: 0.1, t: 0.22 },
      { f: 1046.5, d: 0.22, t: 0.33 },
      { f: 783.99, d: 0.1, t: 0.56 },
      { f: 1046.5, d: 0.35, t: 0.68 },
    ];
    melody.forEach((m) => this.playTone(m.f, m.d, 'square', 0.08, m.t));
  }

  public playGameOverDirge(): void {
    const dirge = [
      { f: 293.66, d: 0.22, t: 0 },
      { f: 261.63, d: 0.22, t: 0.24 },
      { f: 246.94, d: 0.22, t: 0.48 },
      { f: 196.0, d: 0.45, t: 0.72 },
    ];
    dirge.forEach((m) => this.playTone(m.f, m.d, 'sawtooth', 0.07, m.t));
  }
}

export const retroAudio = new RetroAudioEngine();
