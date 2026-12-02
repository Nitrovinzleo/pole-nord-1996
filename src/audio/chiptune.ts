import { GameSettings } from '../engine/types';

// Authentic 4-channel Game Boy style Web Audio Chiptune Synthesizer (zero external audio files needed!)
class ChiptuneEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private step = 0;
  private mode: 'burnout' | 'joyful' | 'stopped' = 'stopped';
  private settings: GameSettings = {
    musicVolume: 55,
    sfxVolume: 75,
    muted: false,
    textSpeed: 'normal',
    relaxedTimer: false,
    keyBindings: { up: [], down: [], left: [], right: [], confirm: [], cancel: [], map: [] },
  };

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) this.ctx = new Ctx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  updateSettings(settings: GameSettings): void {
    this.settings = settings;
  }

  private getMusicGain(): number {
    if (this.settings.muted) return 0;
    return (this.settings.musicVolume / 100) * 0.09;
  }

  private getSfxGain(): number {
    if (this.settings.muted) return 0;
    return (this.settings.sfxVolume / 100) * 0.14;
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType,
    volume: number,
    detune = 0
  ): void {
    if (volume <= 0.001 || freq <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (detune !== 0) osc.detune.setValueAtTime(detune, ctx.currentTime);

    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationSec);
  }

  startMusic(mode: 'burnout' | 'joyful'): void {
    if (this.mode === mode && this.musicTimer !== null) return;
    this.stopMusic();
    this.mode = mode;
    this.step = 0;

    // Melancholic slowed-down minor winter factory motif vs upbeat festive 8-bit anthem
    const burnoutLead = [
      330, 0, 294, 0, 262, 0, 247, 0,
      220, 0, 247, 262, 220, 0, 0, 0,
      330, 0, 349, 0, 330, 0, 294, 0,
      247, 0, 220, 0, 196, 0, 0, 0,
    ];
    const burnoutBass = [
      110, 0, 0, 0, 98, 0, 0, 0,
      87, 0, 0, 0, 82, 0, 0, 0,
    ];

    const joyfulLead = [
      523, 523, 587, 523, 659, 0, 587, 0,
      523, 659, 784, 0, 698, 659, 587, 0,
      587, 587, 659, 587, 784, 0, 659, 0,
      523, 587, 659, 523, 523, 0, 0, 0,
    ];
    const joyfulBass = [
      131, 0, 196, 0, 131, 0, 196, 0,
      147, 0, 220, 0, 196, 0, 147, 0,
    ];

    const intervalMs = mode === 'burnout' ? 320 : 175;

    this.musicTimer = window.setInterval(() => {
      const vol = this.getMusicGain();
      if (vol <= 0.001) return;
      const lead = mode === 'burnout' ? burnoutLead : joyfulLead;
      const bass = mode === 'burnout' ? burnoutBass : joyfulBass;
      const note = lead[this.step % lead.length];
      const bnote = bass[this.step % bass.length];
      const detune = mode === 'burnout' ? -14 : 0; // subtly detuned in burn-out mode!

      if (note > 0) {
        this.playTone(note, (intervalMs / 1000) * 0.85, 'square', vol, detune);
      }
      if (bnote > 0) {
        this.playTone(bnote, (intervalMs / 1000) * 1.4, 'triangle', vol * 1.2, 0);
      }
      this.step++;
    }, intervalMs);
  }

  stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.mode = 'stopped';
  }

  sfxCursor(): void {
    this.playTone(880, 0.045, 'square', this.getSfxGain() * 0.7);
  }

  sfxConfirm(): void {
    const v = this.getSfxGain();
    this.playTone(660, 0.06, 'square', v);
    window.setTimeout(() => this.playTone(990, 0.09, 'square', v), 55);
  }

  sfxCancel(): void {
    const v = this.getSfxGain();
    this.playTone(440, 0.06, 'square', v * 0.8);
    window.setTimeout(() => this.playTone(300, 0.08, 'square', v * 0.7), 50);
  }

  sfxBlip(): void {
    this.playTone(540 + Math.random() * 80, 0.025, 'square', this.getSfxGain() * 0.35);
  }

  sfxStep(): void {
    this.playTone(160, 0.03, 'triangle', this.getSfxGain() * 0.45);
  }

  sfxIceSlide(): void {
    const v = this.getSfxGain() * 0.7;
    this.playTone(740, 0.14, 'triangle', v);
    window.setTimeout(() => this.playTone(980, 0.16, 'triangle', v * 0.7), 70);
  }

  sfxUnlock(): void {
    const v = this.getSfxGain();
    [523, 659, 784, 1046].forEach((f, idx) => {
      window.setTimeout(() => this.playTone(f, 0.13, 'square', v), idx * 80);
    });
  }

  sfxError(): void {
    const v = this.getSfxGain();
    this.playTone(185, 0.14, 'sawtooth', v);
    window.setTimeout(() => this.playTone(135, 0.2, 'sawtooth', v), 110);
  }

  sfxShockwave(): void {
    const v = this.getSfxGain() * 1.25;
    [392, 523, 659, 784, 1046, 1318, 1568].forEach((f, idx) => {
      window.setTimeout(() => this.playTone(f, 0.25, 'square', v), idx * 75);
    });
  }
}

export const chiptune = new ChiptuneEngine();
