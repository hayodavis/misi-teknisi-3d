/**
 * 0 KB Offline Web Audio API SFX Synthesizer.
 * Generates tactile clicks, chimes, safety warnings, switch toggles, and fanfare
 * without external audio assets.
 */

export type SoundEffect =
  | 'click'
  | 'correct'
  | 'error'
  | 'alarm'
  | 'switchToggle'
  | 'pingOk'
  | 'missionComplete';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType,
    volume: number,
    delaySec = 0,
    endFreq?: number
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + durationSec);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    } catch {
      // Ignore audio errors on restricted devices
    }
  }

  public play(effect: SoundEffect): void {
    if (this.muted) return;
    switch (effect) {
      case 'click':
        this.playTone(540, 0.055, 'triangle', 0.07, 0, 380);
        break;
      case 'switchToggle':
        this.playTone(680, 0.045, 'square', 0.04, 0, 880);
        this.playTone(960, 0.05, 'triangle', 0.05, 0.04);
        break;
      case 'correct':
        this.playTone(523.25, 0.11, 'sine', 0.1, 0);
        this.playTone(659.25, 0.12, 'sine', 0.1, 0.09);
        this.playTone(783.99, 0.18, 'sine', 0.11, 0.18);
        break;
      case 'error':
        this.playTone(260, 0.14, 'sawtooth', 0.07, 0, 190);
        this.playTone(190, 0.18, 'sawtooth', 0.06, 0.12, 150);
        break;
      case 'alarm':
        this.playTone(720, 0.11, 'square', 0.055, 0);
        this.playTone(520, 0.11, 'square', 0.055, 0.13);
        break;
      case 'pingOk':
        this.playTone(880, 0.08, 'sine', 0.08, 0);
        this.playTone(1174.66, 0.15, 'sine', 0.09, 0.08);
        break;
      case 'missionComplete':
        this.playTone(523.25, 0.12, 'triangle', 0.11, 0);
        this.playTone(659.25, 0.12, 'triangle', 0.11, 0.1);
        this.playTone(783.99, 0.14, 'triangle', 0.11, 0.2);
        this.playTone(1046.5, 0.34, 'triangle', 0.13, 0.32);
        break;
    }
  }
}

export const sound = new SoundEngine();
