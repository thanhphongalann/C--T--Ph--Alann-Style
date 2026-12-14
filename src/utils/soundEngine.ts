// Match Soundtrack Player + Web Audio API SFX Engine

const BGM_PREF_KEY = 'alann_bgm_enabled';
const SFX_PREF_KEY = 'alann_sfx_enabled';
const MATCH_BGM_URL = '/assets/audio/match-bgm.mp3';
const MOVE_BGM_URL = '/assets/audio/move-bgm.mp3';
const CELEBRATE_SFX_URL = '/assets/audio/celebrate-sfx.mp3';
const DICE_SFX_URL = '/assets/audio/dice-roll.wav';

const BGM_NORMAL_VOLUME = 0.28;
const MOVE_BGM_VOLUME = 0.46;
const CELEBRATE_SFX_VOLUME = 0.56;
const DICE_SFX_VOLUME = 0.68;
const MOVE_MAX_MS = 7000;
const CELEBRATE_MAX_MS = 3000;
const DICE_MAX_MS = 4500;

class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxGain: GainNode | null = null;
  private bgmAudio: HTMLAudioElement | null = null;
  private moveAudio: HTMLAudioElement | null = null;
  private celebrateAudio: HTMLAudioElement | null = null;
  private diceAudio: HTMLAudioElement | null = null;

  private bgmEnabled: boolean =
    typeof localStorage !== 'undefined'
      ? localStorage.getItem(BGM_PREF_KEY) !== 'false'
      : true;
  private sfxEnabled: boolean =
    typeof localStorage !== 'undefined'
      ? localStorage.getItem(SFX_PREF_KEY) !== 'false'
      : true;

  private inMatch = false;
  private isMoving = false;
  private moveCutoffTimer: number | null = null;
  private celebrateCutoffTimer: number | null = null;
  private diceCutoffTimer: number | null = null;
  private lastCelebrateAt = 0;
  private listeners = new Set<() => void>();

  public subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emitChange() {
    for (const fn of this.listeners) fn();
  }

  public isBgmEnabled(): boolean {
    return this.bgmEnabled;
  }

  public isSfxEnabled(): boolean {
    return this.sfxEnabled;
  }

  public isSoundOn(): boolean {
    return this.bgmEnabled || this.sfxEnabled;
  }

  public toggleBgm(): boolean {
    this.bgmEnabled = !this.bgmEnabled;
    try {
      localStorage.setItem(BGM_PREF_KEY, String(this.bgmEnabled));
    } catch {
      // ignore storage errors
    }
    this.ensureContext();
    if (this.bgmEnabled) {
      this.startBgmLoop();
    } else {
      this.stopBgmLoop();
    }
    this.emitChange();
    return this.bgmEnabled;
  }

  public toggleSfx(): boolean {
    this.sfxEnabled = !this.sfxEnabled;
    try {
      localStorage.setItem(SFX_PREF_KEY, String(this.sfxEnabled));
    } catch {
      // ignore
    }
    this.ensureContext();
    if (this.sfxEnabled) {
      this.playClick();
    } else {
      this.stopCelebrate();
      this.stopDiceRoll();
    }
    this.emitChange();
    return this.sfxEnabled;
  }

  public toggleAll(): boolean {
    const next = !(this.bgmEnabled || this.sfxEnabled);
    this.bgmEnabled = next;
    this.sfxEnabled = next;
    try {
      localStorage.setItem(BGM_PREF_KEY, String(next));
      localStorage.setItem(SFX_PREF_KEY, String(next));
    } catch {
      // ignore
    }
    this.ensureContext();
    if (next) {
      this.startBgmLoop();
      this.playClick();
    } else {
      this.stopCelebrate();
      this.stopDiceRoll();
      this.stopBgmLoop();
    }
    this.emitChange();
    return next;
  }

  public setInMatch(active: boolean): void {
    const prev = this.inMatch;
    this.inMatch = active;
    if (active) {
      this.ensureMoveAudio();
      this.ensureCelebrateAudio();
      this.ensureDiceAudio();
      if (!prev && this.bgmAudio) {
        this.bgmAudio.currentTime = 0;
      }
      if (this.bgmEnabled) {
        this.startBgmLoop();
      }
    } else {
      this.setMoving(false);
      this.stopCelebrate();
      this.stopDiceRoll();
      this.stopBgmLoop();
      if (this.bgmAudio) {
        this.bgmAudio.currentTime = 0;
      }
    }
  }

  public setMoving(moving: boolean): void {
    if (this.isMoving === moving) return;
    this.isMoving = moving;

    if (this.moveCutoffTimer !== null) {
      window.clearTimeout(this.moveCutoffTimer);
      this.moveCutoffTimer = null;
    }

    if (moving && this.inMatch) {
      if (this.bgmAudio) {
        this.bgmAudio.volume = BGM_NORMAL_VOLUME;
      }
      if (this.bgmEnabled) {
        const move = this.ensureMoveAudio();
        if (move) {
          move.currentTime = 0;
          move.volume = MOVE_BGM_VOLUME;
          move.play().catch(() => {});
          this.moveCutoffTimer = window.setTimeout(() => {
            if (this.moveAudio && !this.moveAudio.paused) {
              this.moveAudio.pause();
              this.moveAudio.currentTime = 0;
            }
          }, MOVE_MAX_MS);
        }
      }
    } else {
      if (this.moveAudio) {
        this.moveAudio.pause();
        this.moveAudio.currentTime = 0;
      }
      if (this.inMatch && this.bgmAudio) {
        this.bgmAudio.volume = BGM_NORMAL_VOLUME;
      }
    }
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (this.inMatch && this.bgmEnabled) {
      this.startBgmLoop();
      if (this.isMoving && this.moveAudio?.paused) {
        this.moveAudio.play().catch(() => {});
      }
    }
  }

  private ensureBgmAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.bgmAudio) {
      const audio = new Audio(MATCH_BGM_URL);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = BGM_NORMAL_VOLUME;
      this.bgmAudio = audio;
    }
    return this.bgmAudio;
  }

  private ensureMoveAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.moveAudio) {
      const audio = new Audio(MOVE_BGM_URL);
      audio.loop = false;
      audio.preload = 'auto';
      audio.volume = MOVE_BGM_VOLUME;
      audio.addEventListener('timeupdate', () => {
        if (audio.currentTime >= 7.0) {
          audio.pause();
          audio.currentTime = 0;
        }
      });
      this.moveAudio = audio;
    }
    return this.moveAudio;
  }

  private ensureCelebrateAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.celebrateAudio) {
      const audio = new Audio(CELEBRATE_SFX_URL);
      audio.loop = false;
      audio.preload = 'auto';
      audio.volume = CELEBRATE_SFX_VOLUME;
      audio.addEventListener('timeupdate', () => {
        if (audio.currentTime >= 3.0) {
          audio.pause();
          audio.currentTime = 0;
        }
      });
      this.celebrateAudio = audio;
    }
    return this.celebrateAudio;
  }

  private stopCelebrate(): void {
    if (this.celebrateCutoffTimer !== null) {
      window.clearTimeout(this.celebrateCutoffTimer);
      this.celebrateCutoffTimer = null;
    }
    if (this.celebrateAudio && !this.celebrateAudio.paused) {
      this.celebrateAudio.pause();
      this.celebrateAudio.currentTime = 0;
    }
  }

  public playCelebrate3s(): void {
    if (!this.sfxEnabled) return;
    const audio = this.ensureCelebrateAudio();
    if (!audio) return;
    if (this.celebrateCutoffTimer !== null) {
      window.clearTimeout(this.celebrateCutoffTimer);
      this.celebrateCutoffTimer = null;
    }
    this.lastCelebrateAt = Date.now();
    audio.currentTime = 0;
    audio.volume = CELEBRATE_SFX_VOLUME;
    audio.play().catch(() => {});
    this.celebrateCutoffTimer = window.setTimeout(() => {
      this.stopCelebrate();
    }, CELEBRATE_MAX_MS);
  }

  private ensureDiceAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.diceAudio) {
      const audio = new Audio(DICE_SFX_URL);
      audio.loop = false;
      audio.preload = 'auto';
      audio.volume = DICE_SFX_VOLUME;
      this.diceAudio = audio;
    }
    return this.diceAudio;
  }

  private stopDiceRoll(): void {
    if (this.diceCutoffTimer !== null) {
      window.clearTimeout(this.diceCutoffTimer);
      this.diceCutoffTimer = null;
    }
    if (this.diceAudio && !this.diceAudio.paused) {
      this.diceAudio.pause();
      this.diceAudio.currentTime = 0;
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AC) return null;

    const ctx = new AC();
    const master = ctx.createGain();
    master.gain.value = 0.85;
    master.connect(ctx.destination);

    const sfx = ctx.createGain();
    sfx.gain.value = 0.56;
    sfx.connect(master);

    this.ctx = ctx;
    this.sfxGain = sfx;
    return ctx;
  }

  public startBgmLoop(): void {
    if (!this.bgmEnabled || !this.inMatch) return;
    const audio = this.ensureBgmAudio();
    if (!audio) return;
    if (audio.paused) {
      audio.play().catch(() => {
        // Browser will resume on next user pointerdown/keydown via unlock()
      });
    }
  }

  public stopBgmLoop(): void {
    if (this.moveCutoffTimer !== null) {
      window.clearTimeout(this.moveCutoffTimer);
      this.moveCutoffTimer = null;
    }
    if (this.bgmAudio && !this.bgmAudio.paused) {
      this.bgmAudio.pause();
    }
    if (this.moveAudio && !this.moveAudio.paused) {
      this.moveAudio.pause();
      this.moveAudio.currentTime = 0;
    }
  }

  private playMarimbaNote(
    when: number,
    freq: number,
    dur: number,
    vol: number,
    dest: AudioNode,
  ): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, when);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, when);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.16, when);
    g2.gain.exponentialRampToValueAtTime(0.001, when + Math.min(0.12, dur));

    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(vol, when + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, when + dur);

    osc.connect(g);
    osc2.connect(g2);
    g2.connect(g);
    g.connect(dest);

    osc.start(when);
    osc2.start(when);
    osc.stop(when + dur + 0.04);
    osc2.stop(when + dur + 0.04);
  }

  private playWarmBassNote(
    when: number,
    freq: number,
    dur: number,
    vol: number,
    dest: AudioNode,
  ): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, when);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, when);

    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(vol, when + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0008, when + dur);

    osc.connect(filter);
    filter.connect(g);
    g.connect(dest);
    osc.start(when);
    osc.stop(when + dur + 0.05);
  }

  private withSfx(fn: (ctx: AudioContext, dest: GainNode, now: number) => void): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    fn(ctx, this.sfxGain, ctx.currentTime);
  }

  public playClick(): void {
    this.withSfx((ctx, dest, now) => {
      this.playMarimbaNote(now, 880, 0.07, 0.14, dest);
      void ctx;
    });
  }

  public playDiceRoll(): void {
    if (!this.sfxEnabled) return;
    const audio = this.ensureDiceAudio();
    if (!audio) return;
    if (this.diceCutoffTimer !== null) {
      window.clearTimeout(this.diceCutoffTimer);
      this.diceCutoffTimer = null;
    }
    audio.currentTime = 0;
    audio.volume = DICE_SFX_VOLUME;
    audio.play().catch(() => {});
    this.diceCutoffTimer = window.setTimeout(() => {
      this.stopDiceRoll();
    }, DICE_MAX_MS);
  }

  public playStepHop(stepNum: number): void {
    this.withSfx((ctx, dest, now) => {
      const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      const baseFreq = pentatonic[(Math.max(0, stepNum - 1)) % pentatonic.length];
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * 0.78, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.15, now + 0.055);
      osc.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.11);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.10, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.connect(g);
      g.connect(dest);
      osc.start(now);
      osc.stop(now + 0.14);
    });
  }

  public playStartBonus(): void {
    this.withSfx((_ctx, dest, now) => {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
      notes.forEach((f, idx) => {
        this.playMarimbaNote(now + idx * 0.065, f, 0.32, 0.24, dest);
      });
    });
  }

  public playBuyProperty(): void {
    this.playCelebrate3s();
  }

  public playUpgradeHouse(_level: number): void {
    this.playCelebrate3s();
  }

  public playCoinChange(delta: number): void {
    if (Date.now() - this.lastCelebrateAt < 1200) return;
    this.withSfx((_ctx, dest, now) => {
      if (delta >= 0) {
        this.playMarimbaNote(now, 1046.5, 0.16, 0.20, dest);
        this.playMarimbaNote(now + 0.06, 1318.5, 0.24, 0.22, dest);
      } else {
        this.playMarimbaNote(now, 392.0, 0.14, 0.22, dest);
        this.playMarimbaNote(now + 0.08, 293.66, 0.24, 0.22, dest);
      }
    });
  }

  public playCardFlip(): void {
    this.playCelebrate3s();
  }

  public playJailSlam(): void {
    this.withSfx((ctx, dest, now) => {
      this.playWarmBassNote(now, 82.41, 0.45, 0.45, dest);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now + 0.05);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.35);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(750, now);
      g.gain.setValueAtTime(0.22, now + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc.connect(lp);
      lp.connect(g);
      g.connect(dest);
      osc.start(now + 0.05);
      osc.stop(now + 0.40);
    });
  }

  public playFlightTakeoff(): void {
    this.playCelebrate3s();
  }

  public playFestivalX2(): void {
    this.playCelebrate3s();
  }

  public playVictoryFanfare(): void {
    this.withSfx((_ctx, dest, now) => {
      const fanfare = [
        { t: 0.0, f: 523.25, d: 0.16 },
        { t: 0.14, f: 659.25, d: 0.16 },
        { t: 0.28, f: 783.99, d: 0.18 },
        { t: 0.44, f: 1046.5, d: 0.55 },
        { t: 0.62, f: 783.99, d: 0.16 },
        { t: 0.78, f: 1046.5, d: 0.75 },
      ];
      for (const n of fanfare) {
        this.playMarimbaNote(now + n.t, n.f, n.d, 0.30, dest);
      }
      this.playWarmBassNote(now + 0.44, 130.81, 0.9, 0.38, dest);
    });
  }
}

export const soundEngine = new SoundEngine();
