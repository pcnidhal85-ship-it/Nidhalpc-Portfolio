/**
 * Smooth, studio-reverb Web Audio synthesizer for OpeningSequence & PlayIntro.
 * Uses warm detuned sine harmonics, silky low-passed pink air swells,
 * and an in-memory stereo impulse reverb for lush, non-intrusive transitions.
 */

type AudioCtx = AudioContext;

function getAudioContextClass(): (new () => AudioCtx) | null {
  if (typeof window === 'undefined') return null;
  return (
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: new () => AudioCtx }).webkitAudioContext ||
    null
  );
}

export class IntroSfxEngine {
  private ctx: AudioCtx | null = null;
  private dry: GainNode | null = null;
  private master: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private muted = false;
  private disposed = false;

  private ensureContext(): AudioCtx | null {
    if (this.disposed) return null;
    if (this.ctx) return this.ctx;
    const Ctor = getAudioContextClass();
    if (!Ctor) return null;
    try {
      const ctx = new Ctor();

      const master = ctx.createGain();
      master.gain.value = this.muted ? 0 : 0.62;

      // Gentle master warmth filter to keep highs silky
      const warmth = ctx.createBiquadFilter();
      warmth.type = 'lowpass';
      warmth.frequency.value = 2400;
      warmth.Q.value = 0.5;

      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -12;
      limiter.knee.value = 18;
      limiter.ratio.value = 4;
      limiter.attack.value = 0.012;
      limiter.release.value = 0.25;

      // Dry/wet bus feeding an in-memory lush stereo reverb tail
      const dry = ctx.createGain();
      const wet = ctx.createGain();
      wet.gain.value = 0.34;

      const reverb = ctx.createConvolver();
      reverb.buffer = this.buildReverbImpulse(ctx, 1.9, 2.8);

      dry.connect(warmth);
      dry.connect(reverb);
      reverb.connect(wet);
      wet.connect(warmth);

      warmth.connect(master);
      master.connect(limiter);
      limiter.connect(ctx.destination);

      this.ctx = ctx;
      this.dry = dry;
      this.master = master;
      this.noiseBuf = this.buildNoiseBuffer(ctx);
      return ctx;
    } catch {
      return null;
    }
  }

  private buildReverbImpulse(ctx: AudioCtx, seconds: number, decay: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const env = Math.pow(1 - i / length, decay);
        // Low-passed stereo noise for smooth hall tail without metallic grit
        lp = lp * 0.65 + (Math.random() * 2 - 1) * 0.35;
        data[i] = lp * env;
      }
    }
    return impulse;
  }

  private buildNoiseBuffer(ctx: AudioCtx): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 1.8);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Deep velvety brown/pink air noise
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.045 * white) / 1.045;
      data[i] = Math.max(-1, Math.min(1, last * 2.8));
    }
    return buffer;
  }

  async unlock(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state === 'closed' || this.disposed) return false;
    if (ctx.state === 'suspended') {
      try {
        // Chrome/Edge/Safari suspend AudioContext without a gesture and never resolve resume() — bound it cleanly.
        await Promise.race([
          ctx.resume().catch(() => {}),
          new Promise<void>((resolve) => window.setTimeout(resolve, 180)),
        ]);
      } catch {
        return false;
      }
    }
    return !this.disposed && ctx.state === 'running';
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.master && this.ctx) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(muted ? 0 : 0.62, now, 0.06);
    }
  }

  private ready(): { ctx: AudioCtx; out: GainNode; t: number } | null {
    if (this.disposed || this.muted) return null;
    const ctx = this.ensureContext();
    if (!ctx || !this.dry || ctx.state !== 'running') return null;
    return { ctx, out: this.dry, t: ctx.currentTime };
  }

  /** Helper: warm dual-detuned pure sine voice with smooth S-curve fade. */
  private playWarmTone(
    ctx: AudioCtx,
    out: GainNode,
    freqStart: number,
    freqEnd: number,
    start: number,
    attack: number,
    duration: number,
    peak: number,
  ) {
    [-3.5, 3.5].forEach((detuneCents) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.detune.value = detuneCents;
      osc.frequency.setValueAtTime(freqStart, start);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(freqEnd, start + duration * 0.8);
      }

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(peak * 0.5, start + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain).connect(out);
      osc.start(start);
      osc.stop(start + duration + 0.04);
    });
  }

  /** Beat 1: Soft warm breath-in pulse + gentle harmonic bloom. */
  playIn() {
    const r = this.ready();
    if (!r) return;
    const { ctx, out, t } = r;

    this.playWarmTone(ctx, out, 146.83, 98.0, t, 0.07, 0.65, 0.42);
    this.playWarmTone(ctx, out, 440, 440, t + 0.14, 0.08, 0.75, 0.11);
  }

  /** Beat 2: Silky velvet air glide as ! sweeps into PC NIDHAL. */
  playSweep() {
    const r = this.ready();
    if (!r || !this.noiseBuf) return;
    const { ctx, out, t } = r;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.75;
    filter.frequency.setValueAtTime(220, t);
    filter.frequency.exponentialRampToValueAtTime(760, t + 0.32);
    filter.frequency.exponentialRampToValueAtTime(240, t + 0.82);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.55, t + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.88);

    src.connect(filter).connect(gain).connect(out);
    src.start(t);
    src.stop(t + 0.92);

    this.playWarmTone(ctx, out, 220, 293.66, t + 0.06, 0.16, 0.85, 0.14);
  }

  /** Beat 3: Smooth cinematic swell + warm Dsus2 chord pad for PORTFOLIO. */
  playTitleDrop() {
    const r = this.ready();
    if (!r) return;
    const { ctx, out, t } = r;

    // Smooth sub & mid-bass bloom (no harsh click)
    this.playWarmTone(ctx, out, 110, 55, t, 0.06, 1.15, 0.55);

    // Warm Dsus2 pad (D3, A3, E4)
    this.playWarmTone(ctx, out, 146.83, 146.83, t + 0.02, 0.18, 1.45, 0.18);
    this.playWarmTone(ctx, out, 220.0, 220.0, t + 0.05, 0.22, 1.45, 0.14);
    this.playWarmTone(ctx, out, 329.63, 329.63, t + 0.09, 0.26, 1.45, 0.09);
  }

  /** Beat 4: Feather-soft rising air mist as halftone particles assemble. */
  playConverge() {
    const r = this.ready();
    if (!r || !this.noiseBuf) return;
    const { ctx, out, t } = r;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.0;
    filter.frequency.setValueAtTime(280, t);
    filter.frequency.exponentialRampToValueAtTime(980, t + 0.95);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.42, t + 0.42);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.25);

    src.connect(filter).connect(gain).connect(out);
    src.start(t);
    src.stop(t + 1.3);

    this.playWarmTone(ctx, out, 440, 587.33, t + 0.18, 0.35, 1.15, 0.09);
  }

  /** Beat 5: Silky two-note harmonic resolve when ENTER SERIES appears. */
  playReady() {
    const r = this.ready();
    if (!r) return;
    const { ctx, out, t } = r;

    this.playWarmTone(ctx, out, 440.0, 440.0, t, 0.08, 0.95, 0.13);
    this.playWarmTone(ctx, out, 587.33, 587.33, t + 0.14, 0.1, 1.1, 0.14);
  }

  /** Smooth velvet "out" fade whoosh on leaving intro. */
  playOut() {
    const ctx = this.ensureContext();
    if (!ctx || !this.dry || this.muted || this.disposed || ctx.state === 'closed') return;
    if (ctx.state === 'suspended') {
      void ctx.resume().then(
        () => {
          if (!this.disposed) this.emitOut();
        },
        () => {},
      );
      return;
    }
    this.emitOut();
  }

  private emitOut() {
    const r = this.ready();
    if (!r) return;
    const { ctx, out, t } = r;

    this.playWarmTone(ctx, out, 196.0, 73.42, t, 0.05, 0.65, 0.36);

    if (this.noiseBuf) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1100, t);
      filter.frequency.exponentialRampToValueAtTime(160, t + 0.55);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, t);
      nGain.gain.linearRampToValueAtTime(0.45, t + 0.09);
      nGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      src.connect(filter).connect(nGain).connect(out);
      src.start(t);
      src.stop(t + 0.64);
    }
  }

  dispose() {
    this.disposed = true;
    const ctx = this.ctx;
    this.ctx = null;
    this.dry = null;
    this.master = null;
    if (!ctx || ctx.state === 'closed') return;
    window.setTimeout(() => {
      if (ctx.state !== 'closed') void ctx.close().catch(() => {});
    }, 900);
  }
}
