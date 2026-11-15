import { BiomeId } from './types';

class SoundManager {
  private ctx: AudioContext | null = null;
  private musicEnabled = true;
  private sfxEnabled = true;
  private volume = 0.6;
  private musicInterval: number | null = null;
  private currentBiome: BiomeId | null = null;
  private noteIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public configure(musicEnabled: boolean, sfxEnabled: boolean, volume: number): void {
    this.musicEnabled = musicEnabled;
    this.sfxEnabled = sfxEnabled;
    this.volume = Math.max(0, Math.min(1, volume));
    if (!this.musicEnabled) {
      this.stopMusic();
    } else if (this.currentBiome && this.musicInterval === null) {
      this.startMusic(this.currentBiome);
    }
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainLevel = 0.16,
    delay = 0,
    slideTo?: number
  ): void {
    if (!this.sfxEnabled || this.volume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }

    const effectiveGain = Math.max(0.001, gainLevel * this.volume);
    gain.gain.setValueAtTime(effectiveGain, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private musicTone(freq: number, duration: number, type: OscillatorType, gainLevel: number): void {
    if (!this.musicEnabled || this.volume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    const effectiveGain = Math.max(0.001, gainLevel * this.volume * 0.45);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(effectiveGain, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playJump(): void {
    this.tone(290, 0.13, 'triangle', 0.18, 0, 560);
  }

  public playDoubleJump(): void {
    this.tone(420, 0.1, 'triangle', 0.18, 0, 760);
    this.tone(620, 0.12, 'sine', 0.12, 0.05, 880);
  }

  public playCoin(isGolden = false): void {
    if (isGolden) {
      this.tone(988, 0.09, 'sine', 0.2, 0);
      this.tone(1318, 0.12, 'sine', 0.2, 0.06);
      this.tone(1760, 0.18, 'triangle', 0.16, 0.12);
    } else {
      this.tone(880, 0.08, 'sine', 0.17, 0);
      this.tone(1318, 0.14, 'sine', 0.16, 0.06);
    }
  }

  public playPowerUp(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.tone(n, 0.12, 'triangle', 0.16, i * 0.06));
  }

  public playStomp(): void {
    this.tone(220, 0.08, 'square', 0.14, 0, 110);
    this.tone(440, 0.11, 'triangle', 0.16, 0.04, 660);
  }

  public playHurt(): void {
    this.tone(210, 0.18, 'sawtooth', 0.2, 0, 80);
    this.tone(150, 0.22, 'square', 0.12, 0.05, 65);
  }

  public playShieldBlock(): void {
    this.tone(540, 0.12, 'sine', 0.2, 0, 320);
    this.tone(720, 0.16, 'triangle', 0.15, 0.05, 480);
  }

  public playCheckpoint(): void {
    this.tone(587.33, 0.1, 'triangle', 0.18, 0);
    this.tone(783.99, 0.12, 'triangle', 0.18, 0.08);
    this.tone(1174.66, 0.22, 'sine', 0.18, 0.16);
  }

  public playKey(): void {
    this.tone(783.99, 0.09, 'sine', 0.2, 0);
    this.tone(987.77, 0.11, 'sine', 0.2, 0.07);
    this.tone(1567.98, 0.24, 'triangle', 0.18, 0.14);
  }

  public playChest(): void {
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    chord.forEach((n, i) => this.tone(n, 0.15, 'triangle', 0.16, i * 0.055));
  }

  public playDoorOpen(): void {
    this.tone(240, 0.16, 'triangle', 0.16, 0, 480);
    this.tone(480, 0.22, 'sine', 0.14, 0.12, 720);
  }

  public playFireball(): void {
    this.tone(320, 0.16, 'sawtooth', 0.09, 0, 110);
  }

  public playDragonRoar(): void {
    this.tone(140, 0.35, 'sawtooth', 0.2, 0, 75);
    this.tone(105, 0.4, 'square', 0.14, 0.08, 60);
  }

  public playLevelComplete(): void {
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.1, 0.2, 0.3, 0.45, 0.58];
    fanfare.forEach((n, i) => this.tone(n, 0.22, 'triangle', 0.18, times[i]));
  }

  public playVictory(): void {
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    fanfare.forEach((n, i) => this.tone(n, 0.26, 'triangle', 0.2, i * 0.11));
  }

  public playGameOver(): void {
    const notes = [392.0, 349.23, 311.13, 261.63];
    notes.forEach((n, i) => this.tone(n, 0.25, 'sawtooth', 0.13, i * 0.18));
  }

  public startMusic(biome: BiomeId): void {
    if (this.currentBiome === biome && this.musicInterval !== null) return;
    this.stopMusic();
    this.currentBiome = biome;
    if (!this.musicEnabled) return;

    const melodies: Record<BiomeId, number[]> = {
      forest: [392, 440, 493.88, 587.33, 493.88, 440, 392, 329.63, 392, 493.88, 587.33, 659.25, 587.33, 493.88, 440, 392],
      frozen: [523.25, 659.25, 587.33, 493.88, 440, 523.25, 493.88, 392, 523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88, 440],
      desert: [329.63, 349.23, 440, 493.88, 440, 349.23, 329.63, 293.66, 329.63, 440, 523.25, 493.88, 440, 349.23, 329.63, 261.63],
      cave: [261.63, 311.13, 392, 311.13, 293.66, 349.23, 261.63, 233.08, 261.63, 311.13, 392, 466.16, 392, 349.23, 311.13, 261.63],
      castle: [220, 261.63, 329.63, 293.66, 220, 349.23, 329.63, 246.94, 220, 293.66, 392, 349.23, 329.63, 293.66, 261.63, 246.94],
    };

    const tempos: Record<BiomeId, number> = {
      forest: 260,
      frozen: 280,
      desert: 240,
      cave: 300,
      castle: 210,
    };

    const notes = melodies[biome];
    const tempo = tempos[biome];
    this.noteIndex = 0;

    this.musicInterval = window.setInterval(() => {
      if (!this.musicEnabled) return;
      const freq = notes[this.noteIndex % notes.length];
      const wave: OscillatorType = biome === 'castle' ? 'triangle' : biome === 'cave' ? 'sine' : 'triangle';
      this.musicTone(freq, tempo / 1000 * 0.85, wave, 0.14);
      if (this.noteIndex % 4 === 0) {
        this.musicTone(freq / 2, tempo / 1000 * 1.4, 'sine', 0.12);
      }
      this.noteIndex++;
    }, tempo);
  }

  public stopMusic(): void {
    if (this.musicInterval !== null) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }
}

export const soundManager = new SoundManager();
