// Cozy Web Audio API Synthesizer & Background Music Engine (Zero external MP3 failures!)

const BGM_PREF_KEY = 'alann_bgm_enabled';
const SFX_PREF_KEY = 'alann_sfx_enabled';

// Warm C Major Pentatonic notes (Hz) reminiscent of cheerful acoustic bamboo/marimba board games
const BGM_MELODY_SEQ: Array<{ freq: number | null; dur: number }> = [
  { freq: 523.25, dur: 0.5 }, // C5
  { freq: 659.25, dur: 0.5 }, // E5
  { freq: 783.99, dur: 0.5 }, // G5
  { freq: 659.25, dur: 0.5 }, // E5
  { freq: 587.33, dur: 0.5 }, // D5
  { freq: 659.25, dur: 0.5 }, // E5
  { freq: 440.0, dur: 1.0 },  // A4
  { freq: 523.25, dur: 0.5 }, // C5
  { freq: 587.33, dur: 0.5 }, // D5
  { freq: 659.25, dur: 0.5 }, // E5
  { freq: 783.99, dur: 0.5 }, // G5
  { freq: 880.0, dur: 0.75 }, // A5
  { freq: 783.99, dur: 0.75 }, // G5
  { freq: 659.25, dur: 0.5 }, // E5
  { freq: 587.33, dur: 0.5 }, // D5
  { freq: 523.25, dur: 1.0 }, // C5
  { freq: null, dur: 0.5 },
  { freq: 392.0, dur: 0.5 }, // G4
  { freq: 440.0, dur: 0.5 }, // A4
  { freq: 523.25, dur: 0.5 }, // C5
  { freq: 587.33, dur: 0.75 }, // D5
  { freq: 659.25, dur: 0.75 }, // E5
  { freq: 523.25, dur: 1.0 }, // C5
];

const BGM_BASS_SEQ = [130.81, 130.81, 110.0, 110.0, 87.31, 98.0, 130.81, 98.0]; // C3, A2, F2, G2

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private bgmEnabled: boolean =
    typeof localStorage !== 'undefined'
      ? localStorage.getItem(BGM_PREF_KEY) !== 'false'
      : true;
  private sfxEnabled: boolean =
    typeof localStorage !== 'undefined'
      ? localStorage.getItem(SFX_PREF_KEY) !== 'false'
      : true;

  private bgmTimer: number | null = null;
  private bgmStepIdx = 0;
  private nextNoteTime = 0;
  private unlocked = false;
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
    if (this.sfxEnabled) this.playClick();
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
      this.stopBgmLoop();
    }
    this.emitChange();
    return next;
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (!this.unlocked) {
      this.unlocked = true;
      if (this.bgmEnabled) {
        this.startBgmLoop();
      }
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

    const bgm = ctx.createGain();
    bgm.gain.value = 0.22;
    bgm.connect(master);

    const sfx = ctx.createGain();
    sfx.gain.value = 0.56;
    sfx.connect(master);

    // Reusable noise buffer for dice rattle / card swooshes
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      ch[i] = Math.random() * 2 - 1;
    }

    this.ctx = ctx;
    this.masterGain = master;
    this.bgmGain = bgm;
    this.sfxGain = sfx;
    this.noiseBuffer = buf;
    return ctx;
  }

  public startBgmLoop(): void {
    if (!this.bgmEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.bgmGain) return;
    if (this.bgmTimer !== null) return;

    this.nextNoteTime = ctx.currentTime + 0.08;
    this.bgmTimer = window.setInterval(() => {
      if (!this.bgmEnabled || !this.ctx || !this.bgmGain) return;
      if (this.ctx.state === 'suspended') return;
      const tempoBeat = 0.36; // relaxed ~83 BPM quarter/eighth pulse
      while (this.nextNoteTime < this.ctx.currentTime + 0.35) {
        const note = BGM_MELODY_SEQ[this.bgmStepIdx % BGM_MELODY_SEQ.length];
        const stepSec = note.dur * tempoBeat;
        if (note.freq) {
          this.playMarimbaNote(this.nextNoteTime, note.freq, stepSec * 0.95, 0.14, this.bgmGain);
        }
        if (this.bgmStepIdx % 3 === 0) {
          const bassFreq =
            BGM_BASS_SEQ[Math.floor(this.bgmStepIdx / 3) % BGM_BASS_SEQ.length];
          this.playWarmBassNote(this.nextNoteTime, bassFreq, tempoBeat * 2.2, 0.12, this.bgmGain);
        }
        this.nextNoteTime += stepSec;
        this.bgmStepIdx += 1;
      }
    }, 120);
  }

  public stopBgmLoop(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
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
    this.withSfx((ctx, dest, now) => {
      // Rhythmic wooden rattle + 6 ivory clicks settling down!
      const clicks = [0, 0.07, 0.14, 0.22, 0.32, 0.45, 0.62, 0.80];
      clicks.forEach((offset, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const f = 320 + ((idx * 137) % 340);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + offset);
        osc.frequency.exponentialRampToValueAtTime(140, now + offset + 0.045);
        g.gain.setValueAtTime(0.26 * (1 - idx * 0.06), now + offset);
        g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.05);
        osc.connect(g);
        g.connect(dest);
        osc.start(now + offset);
        osc.stop(now + offset + 0.055);
      });
      if (this.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1100, now);
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.14, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        src.connect(bp);
        bp.connect(ng);
        ng.connect(dest);
        src.start(now);
        src.stop(now + 0.36);
      }
    });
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
      g.gain.linearRampToValueAtTime(0.24, now + 0.01);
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
    this.withSfx((_ctx, dest, now) => {
      this.playWarmBassNote(now, 196.0, 0.14, 0.28, dest);
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        this.playMarimbaNote(now + 0.04 + idx * 0.055, f, 0.28, 0.24, dest);
      });
    });
  }

  public playUpgradeHouse(level: number): void {
    this.withSfx((ctx, dest, now) => {
      // Twin crisp wood construction taps + bright chord!
      this.playMarimbaNote(now, 320, 0.08, 0.26, dest);
      this.playMarimbaNote(now + 0.09, 440, 0.08, 0.26, dest);
      if (level >= 4) {
        // Landmark Monument Gong & Fanfare!
        this.playWarmBassNote(now + 0.14, 130.81, 0.9, 0.42, dest);
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
          this.playMarimbaNote(now + 0.18 + idx * 0.07, f, 0.48, 0.28, dest);
        });
      } else {
        [587.33, 783.99, 987.77].forEach((f, idx) => {
          this.playMarimbaNote(now + 0.16 + idx * 0.06, f, 0.30, 0.24, dest);
        });
      }
      void ctx;
    });
  }

  public playCoinChange(delta: number): void {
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
    this.withSfx((ctx, dest, now) => {
      if (this.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = 'bandpass';
        hp.frequency.setValueAtTime(600, now);
        hp.frequency.exponentialRampToValueAtTime(2400, now + 0.24);
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.20, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        src.connect(hp);
        hp.connect(ng);
        ng.connect(dest);
        src.start(now);
        src.stop(now + 0.27);
      }
      [659.25, 783.99, 1046.5].forEach((f, idx) => {
        this.playMarimbaNote(now + 0.16 + idx * 0.065, f, 0.28, 0.20, dest);
      });
    });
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
    this.withSfx((ctx, dest, now) => {
      if (this.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(300, now);
        bp.frequency.exponentialRampToValueAtTime(2200, now + 0.42);
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.18, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        src.connect(bp);
        bp.connect(ng);
        ng.connect(dest);
        src.start(now);
        src.stop(now + 0.46);
      }
      this.playMarimbaNote(now + 0.08, 783.99, 0.18, 0.22, dest);
      this.playMarimbaNote(now + 0.20, 1046.5, 0.30, 0.24, dest);
    });
  }

  public playFestivalX2(): void {
    this.withSfx((_ctx, dest, now) => {
      [587.33, 739.99, 880.0, 1174.66].forEach((f, idx) => {
        this.playMarimbaNote(now + idx * 0.06, f, 0.35, 0.26, dest);
      });
    });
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
