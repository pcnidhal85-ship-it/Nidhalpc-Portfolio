import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { profile } from '../data/portfolio';
import { useFinePointer, useReducedMotionPref } from '../hooks/useMedia';
import { IntroSfxEngine } from '../utils/introSfx';
import { EASE, Magnetic } from './fx';

/**
 * Video-inspired cinematic opening sequence:
 * black -> center dot -> ! domino tilt -> metallic PC NIDHAL -> PORTFOLIO + starfield -> particle portrait assembly (cursor-repelling) -> ▶ PLAY
 */
const TIMELINE = [
  { at: 180, beat: 1 }, // center dot -> !
  { at: 1150, beat: 2 }, // ! domino sweep -> PC NIDHAL
  { at: 2450, beat: 3 }, // PORTFOLIO + starfield scatter
  { at: 3250, beat: 4 }, // particles assemble into halftone portrait
  { at: 4650, beat: 5 }, // role + ▶ PLAY
];

type DotParticle = {
  tx: number;
  ty: number;
  sx: number;
  sy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  phase: number;
  stagger: number;
};

export default function OpeningSequence({ onDone }: { onDone: () => void }) {
  const reduced = useReducedMotionPref();
  const fine = useFinePointer();
  const [beat, setBeat] = useState(reduced ? 5 : 0);
  const [started, setStarted] = useState(reduced);
  const [needsGesture, setNeedsGesture] = useState(false);
  const [muted, setMuted] = useState(false);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const beatRef = useRef(beat);
  beatRef.current = beat;
  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  const sfxRef = useRef<IntroSfxEngine | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const portraitSrc = profile.portrait.heroSrc || profile.portrait.src;

  const finish = useCallback(() => {
    sfxRef.current?.playOut();
    onDone();
  }, [onDone]);

  const startWithAudio = useCallback(async () => {
    const sfx = sfxRef.current;
    if (sfx) {
      sfx.setMuted(false);
      setMuted(false);
      const ok = await sfx.unlock();
      if (ok) {
        setAudioUnlocked(true);
      }
    }
    setNeedsGesture(false);
    setStarted(true);
  }, []);

  const startMuted = useCallback(() => {
    setMuted(true);
    sfxRef.current?.setMuted(true);
    setNeedsGesture(false);
    setStarted(true);
  }, []);

  // Initialize Web Audio SFX engine; auto-start if browser allows audio, otherwise show minimal 1-tap start
  useEffect(() => {
    const sfx = new IntroSfxEngine();
    sfxRef.current = sfx;

    let cancelled = false;
    const tryUnlock = async () => {
      const ok = await sfx.unlock();
      if (cancelled) return;
      if (ok) {
        setAudioUnlocked(true);
        setNeedsGesture(false);
        setStarted(true);
      } else {
        setNeedsGesture(true);
      }
    };

    if (!reduced) {
      void tryUnlock();
    }

    const onGesture = () => {
      if (!mutedRef.current) void tryUnlock();
    };
    window.addEventListener('pointerdown', onGesture, { passive: true });
    window.addEventListener('keydown', onGesture, { passive: true });

    return () => {
      cancelled = true;
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
      sfx.dispose();
      sfxRef.current = null;
    };
  }, [reduced]);

  useEffect(() => {
    sfxRef.current?.setMuted(muted);
  }, [muted]);

  // Play minimal beat-synced SFX cues (strictly non-intrusive)
  useEffect(() => {
    if (reduced || muted || !started) return;
    const sfx = sfxRef.current;
    if (!sfx) return;
    if (beat === 1) sfx.playIn();
    else if (beat === 2) sfx.playSweep();
    else if (beat === 3) sfx.playTitleDrop();
    else if (beat === 4) sfx.playConverge();
    else if (beat === 5) sfx.playReady();
  }, [beat, reduced, muted, started]);

  useEffect(() => {
    if (reduced || !started) return;
    const timers = TIMELINE.map(({ at, beat: b }) => window.setTimeout(() => setBeat(b), at));
    return () => timers.forEach(clearTimeout);
  }, [reduced, started]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        finish();
        return;
      }
      if (needsGesture && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        void startWithAudio();
        return;
      }
      if (started && e.key === 'Enter') finish();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finish, needsGesture, started, startWithAudio]);

  // Halftone particle portrait assembly + cursor repulsion canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;
    let raf = 0;
    let W = 0;
    let H = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const dots: DotParticle[] = [];
    let loadedImg: HTMLImageElement | null = null;

    let mx = -9999;
    let my = -9999;
    let pointerInside = false;
    let assembleStart = reduced ? -99999 : 0;

    const buildParticles = () => {
      dots.length = 0;
      if (!W || !H) return;

      if (loadedImg && loadedImg.naturalWidth > 0) {
        const aspect = loadedImg.naturalWidth / loadedImg.naturalHeight;
        const targetH = Math.min(H * 0.78, 720);
        const targetW = targetH * aspect;
        const offsetX = (W - targetW) * 0.5;
        const offsetY = H - targetH - Math.max(0, H * 0.04);

        const off = document.createElement('canvas');
        const ow = Math.max(1, Math.round(targetW));
        const oh = Math.max(1, Math.round(targetH));
        off.width = ow;
        off.height = oh;
        const octx = off.getContext('2d');
        if (octx) {
          octx.drawImage(loadedImg, 0, 0, ow, oh);
          const data = octx.getImageData(0, 0, ow, oh).data;
          const STEP = W < 640 ? 6 : 7;

          for (let py = 0; py < oh; py += STEP) {
            const yFade = py / oh > 0.78 ? Math.max(0, 1 - (py / oh - 0.78) / 0.22) : 1;
            if (yFade <= 0.05) continue;

            for (let px = 0; px < ow; px += STEP) {
              const idx = (py * ow + px) * 4;
              const alpha = (data[idx + 3] / 255) * yFade;
              if (alpha < 0.25) continue;

              const r = data[idx];
              const g = data[idx + 1];
              const b = data[idx + 2];
              const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

              // Boost silver/bone halftone contrast while keeping blue sunglasses & crimson rim hints
              const isBlue = b > r + 28 && b > 90;
              const isCrimsonRim = r > g + 35 && r > 75;

              let cr: number;
              let cg: number;
              let cb: number;
              if (isBlue) {
                cr = Math.min(255, Math.round(r * 0.8 + 55));
                cg = Math.min(255, Math.round(g * 0.95 + 75));
                cb = Math.min(255, Math.round(b * 1.15 + 45));
              } else if (isCrimsonRim) {
                cr = Math.min(255, Math.round(r * 1.15 + 45));
                cg = Math.round(g * 0.7 + 15);
                cb = Math.round(b * 0.7 + 25);
              } else {
                // High-contrast metallic silver-bone halftone palette matching video aesthetic
                const tone = Math.round(85 + lum * 170);
                cr = Math.min(255, Math.round(tone * 0.7 + r * 0.35));
                cg = Math.min(255, Math.round(tone * 0.7 + g * 0.35));
                cb = Math.min(255, Math.round(tone * 0.74 + b * 0.35));
              }

              const tx = offsetX + px;
              const ty = offsetY + py;
              const angle = Math.random() * Math.PI * 2;
              const dist = Math.max(W, H) * (0.28 + Math.random() * 0.45);
              const sx = W * 0.5 + Math.cos(angle) * dist;
              const sy = H * 0.45 + Math.sin(angle) * dist;

              const dotR = (W < 640 ? 1.1 : 1.35) + lum * (W < 640 ? 1.55 : 2.1);

              dots.push({
                tx,
                ty,
                sx,
                sy,
                x: reduced ? tx : sx,
                y: reduced ? ty : sy,
                vx: 0,
                vy: 0,
                r: dotR * Math.min(1, alpha * 1.15),
                color: `rgba(${cr},${cg},${cb},${(0.45 + lum * 0.55) * alpha})`,
                phase: Math.random() * Math.PI * 2,
                stagger: Math.random() * 0.35,
              });
            }
          }
        }
      }

      // Add subtle ambient starfield dust around edges
      const dustCount = 110;
      for (let i = 0; i < dustCount; i++) {
        const tx = Math.random() * W;
        const ty = Math.random() * H;
        dots.push({
          tx,
          ty,
          sx: Math.random() * W,
          sy: Math.random() * H,
          x: tx,
          y: ty,
          vx: 0,
          vy: 0,
          r: 0.6 + Math.random() * 1.0,
          color: Math.random() < 0.2 ? 'rgba(255,61,90,0.28)' : 'rgba(244,241,236,0.22)',
          phase: Math.random() * Math.PI * 2,
          stagger: 0,
        });
      }
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(d.tx, d.ty, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildParticles();
      if (reduced) drawStatic();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    if (portraitSrc) {
      const img = new Image();
      img.onload = () => {
        if (cancelled) return;
        loadedImg = img;
        buildParticles();
        if (reduced) drawStatic();
      };
      img.src = portraitSrc;
    }

    if (reduced) {
      return () => {
        cancelled = true;
        ro.disconnect();
      };
    }

    const REPEL_R = 110;
    const REPEL_SQ = REPEL_R * REPEL_R;

    const tick = (now: number) => {
      if (cancelled) return;

      const currentBeat = beatRef.current;
      ctx.clearRect(0, 0, W, H);

      if (currentBeat >= 3) {
        if (currentBeat >= 4 && !assembleStart) {
          assembleStart = now;
        }

        const elapsed = currentBeat >= 4 ? Math.max(0, (now - assembleStart) / 1000) : 0;
        const t = now * 0.0014;

        for (let i = 0; i < dots.length; i++) {
          const d = dots[i];

          if (reduced) {
            ctx.fillStyle = d.color;
            ctx.fillRect(d.tx - d.r, d.ty - d.r, d.r * 2, d.r * 2);
            continue;
          }

          if (currentBeat === 3) {
            // Starfield drift phase before converging
            d.x += Math.cos(t + d.phase) * 0.35;
            d.y += Math.sin(t * 0.9 + d.phase) * 0.35;
            ctx.globalAlpha = 0.7;
            ctx.fillStyle = d.color;
            ctx.beginPath();
            ctx.arc(d.x, d.y, Math.max(0.9, d.r * 0.75), 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Smooth vortex-style convergence from starfield into portrait
            const localP = Math.max(0, Math.min(1, (elapsed - d.stagger) / 1.35));
            const ease = 1 - Math.pow(1 - localP, 3);

            const homeX = d.sx + (d.tx - d.sx) * ease;
            const homeY = d.sy + (d.ty - d.sy) * ease;

            // Cursor repulsion once assembled (mirrors reference video cursor interaction)
            if (fine && pointerInside && localP > 0.7) {
              const dx = d.x - mx;
              const dy = d.y - my;
              const distSq = dx * dx + dy * dy;
              if (distSq < REPEL_SQ) {
                const dist = Math.sqrt(distSq) || 1;
                const force = (1 - dist / REPEL_R) * 5.2;
                d.vx += (dx / dist) * force;
                d.vy += (dy / dist) * force;
              }
            }

            // Spring back to assembled dot position + subtle breathing shimmer
            const breathX = Math.cos(t + d.phase) * 0.55;
            const breathY = Math.sin(t * 1.1 + d.phase) * 0.55;
            d.vx += (homeX + breathX - d.x) * 0.14;
            d.vy += (homeY + breathY - d.y) * 0.14;
            d.vx *= 0.8;
            d.vy *= 0.8;
            d.x += d.vx;
            d.y += d.vy;

            ctx.globalAlpha = 0.35 + ease * 0.65;
            ctx.fillStyle = d.color;
            ctx.beginPath();
            ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      }

      raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (!fine) return;
      const rect = canvas.getBoundingClientRect();
      mx = e.clientX - rect.left;
      my = e.clientY - rect.top;
      pointerInside = true;
    };
    const onLeave = () => {
      pointerInside = false;
    };

    if (fine) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.addEventListener('pointerleave', onLeave);
    }

    raf = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      if (fine) {
        window.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerleave', onLeave);
      }
    };
  }, [portraitSrc, reduced, fine]);

  const metallicTextStyle = {
    backgroundImage: 'linear-gradient(180deg, #ffffff 0%, #e4e2dd 44%, #8d929c 100%)',
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    color: 'transparent',
  } as const;

  const firstLetters = profile.displayName.toUpperCase().split('');

  return (
    <motion.div
      className="fixed inset-0 z-[120] overflow-hidden bg-[#040406]"
      exit={{ opacity: 0, scale: 1.03, filter: 'blur(10px)' }}
      transition={{ duration: 0.85, ease: EASE }}
      role="dialog"
      aria-label="Opening titles"
    >
      {/* Subtle dark crimson ambient vignette */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(55% 48% at 50% 48%, rgba(229,19,43,0.14), rgba(7,7,10,0.4) 55%, #040406 100%)',
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: beat >= 3 ? 1 : 0.3 }}
        transition={{ duration: 1.2 }}
      />

      {/* Interactive halftone particle portrait canvas */}
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 z-[2] h-full w-full" />

      {/* Bottom vignette so title & play button read clearly */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-[44vh] bg-gradient-to-t from-[#040406] via-[#040406]/75 to-transparent"
      />

      {/* Minimal 1-click entry when browser autoplay policy blocks sound on cold load */}
      <AnimatePresence>
        {needsGesture && !started && (
          <motion.div
            key="audio-gate"
            className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-5 px-4 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.96, filter: 'blur(8px)' }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <p className="font-sans text-[10px] font-bold uppercase tracking-[0.44em] text-crimson-2 sm:text-xs">
              {profile.originalLabel}
            </p>
            <Magnetic>
              <button
                type="button"
                data-cursor="play"
                onClick={() => void startWithAudio()}
                className="group flex items-center gap-3 rounded-full border border-crimson-2/50 bg-ink-2/90 px-8 py-4 font-sans text-sm font-bold tracking-[0.18em] text-bone shadow-[0_0_50px_rgba(229,19,43,0.3)] transition hover:border-crimson-2 hover:bg-crimson hover:text-white sm:text-base"
              >
                <span className="text-base transition-transform group-hover:scale-110">♪</span> ENTER WITH SOUND
              </button>
            </Magnetic>
            <button
              type="button"
              onClick={startMuted}
              className="text-[11px] font-semibold tracking-[0.22em] text-smoke transition hover:text-mist"
            >
              CONTINUE MUTED
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BEAT 1 & 2: Center Dot -> ! -> Domino Sweep revealing PC NIDHAL */}
      <AnimatePresence>
        {(beat === 1 || beat === 2) && !reduced && (
          <motion.div
            key="exclamation-name"
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-4"
            exit={{ opacity: 0, scale: 0.94, filter: 'blur(10px)' }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <div className="relative flex items-center justify-center">
              {/* Name revealed letter by letter as the ! tilts away */}
              {beat >= 2 && (
                <div className="flex overflow-hidden py-2">
                  {firstLetters.map((ch, idx) => (
                    <motion.span
                      key={`${ch}-${idx}`}
                      className="inline-block font-display leading-[0.86] tracking-[0.04em] drop-shadow-[0_12px_36px_rgba(0,0,0,0.9)]"
                      style={{
                        fontSize: 'clamp(3.6rem, 15vw, 10.5rem)',
                        ...metallicTextStyle,
                      }}
                      initial={{ opacity: 0, y: 40, filter: 'blur(10px)' }}
                      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      transition={{ duration: 0.55, delay: idx * 0.045, ease: EASE }}
                    >
                      {ch === ' ' ? '\u00A0' : ch}
                    </motion.span>
                  ))}
                </div>
              )}

              {/* The ! Exclamation Mark: Dot pops in -> bar stretches up -> domino tilts & sweeps out */}
              <motion.div
                className="flex flex-col items-center gap-2.5"
                style={{ originX: '50%', originY: '88%' }}
                initial={{ scale: 0, opacity: 0 }}
                animate={
                  beat === 1
                    ? { scale: 1, opacity: 1, rotate: -6, x: 0 }
                    : { rotate: 62, x: 180, opacity: 0, scale: 0.85 }
                }
                transition={{
                  duration: beat === 1 ? 0.55 : 0.7,
                  ease: EASE,
                }}
              >
                <motion.span
                  className="block w-4 rounded-sm sm:w-5"
                  style={{
                    background: 'linear-gradient(180deg, #ffffff 0%, #b5bac4 100%)',
                  }}
                  initial={{ height: 0, opacity: 0 }}
                  animate={beat >= 1 ? { height: 76, opacity: 1 } : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.42, delay: 0.28, ease: EASE }}
                />
                <span className="block h-4 w-4 rounded-full bg-crimson-2 shadow-[0_0_24px_rgba(255,61,90,0.85)] sm:h-5 sm:w-5" />
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BEAT 3+: Bold metallic PORTFOLIO / THE SERIES over the assembling particle portrait */}
      {beat >= 3 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[16vh] z-10 flex flex-col items-center px-4 text-center sm:bottom-[15vh]">
          <motion.p
            className="mb-2 font-sans text-[10px] font-bold uppercase tracking-[0.46em] text-crimson-2 sm:text-xs"
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            {profile.displayName.toUpperCase()} · {profile.seriesTag}
          </motion.p>

          <motion.h1
            className="font-display leading-[0.82] tracking-[0.03em] drop-shadow-[0_14px_48px_rgba(0,0,0,0.95)]"
            style={{
              fontSize: 'clamp(3.2rem, 15.5vw, 11.5rem)',
              ...metallicTextStyle,
            }}
            initial={reduced ? false : { opacity: 0, y: 36, scale: 1.08, filter: 'blur(14px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            transition={{ duration: 0.95, ease: EASE }}
          >
            PORTFOLIO
          </motion.h1>

          <motion.div
            className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-mist sm:text-sm"
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.2, ease: EASE }}
          >
            <span className="font-semibold text-bone">{profile.role}</span>
            <span className="h-1 w-1 rounded-full bg-crimson-2" />
            <span className="font-serif italic text-bone/80">{profile.originalLabel}</span>
          </motion.div>
        </div>
      )}

      {/* BEAT 5: ▶ PLAY button + subtle hint */}
      <div className="absolute inset-x-0 bottom-[5vh] z-20 flex flex-col items-center gap-2 px-4 text-center">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 16, scale: 0.9 }}
          animate={beat >= 5 ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 16, scale: 0.9 }}
          transition={{ duration: 0.65, ease: EASE }}
        >
          <Magnetic>
            <button
              type="button"
              data-cursor="play"
              onClick={finish}
              tabIndex={beat >= 5 ? 0 : -1}
              className="group flex items-center gap-3 rounded-full bg-bone px-8 py-3.5 font-sans text-sm font-bold tracking-wide text-ink shadow-[0_0_50px_rgba(229,19,43,0.45)] transition hover:bg-white sm:px-9 sm:py-4 sm:text-base"
            >
              <span className="text-base transition-transform group-hover:scale-125 sm:text-lg">▶</span> ENTER SERIES
            </button>
          </Magnetic>
        </motion.div>
      </div>

      <div className="absolute right-4 top-5 z-40 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            const sfx = sfxRef.current;
            if (!sfx) return;
            if (!audioUnlocked) {
              setMuted(false);
              sfx.setMuted(false);
              void sfx.unlock().then((ok) => {
                setAudioUnlocked(ok);
                if (ok) sfx.playIn();
              });
              return;
            }
            setMuted((m) => !m);
          }}
          aria-pressed={!muted && audioUnlocked}
          aria-label={muted ? 'Unmute intro sound' : 'Mute intro sound'}
          className="rounded-full border border-white/20 px-3 py-2 font-sans text-[11px] font-semibold tracking-[0.16em] text-mist transition hover:border-white/60 hover:text-bone"
        >
          {muted ? 'MUTED' : audioUnlocked ? '♪ SFX' : '♪ SOUND'}
        </button>
        <button
          type="button"
          onClick={finish}
          className="rounded-full border border-white/20 px-4 py-2 font-sans text-[11px] font-semibold tracking-[0.2em] text-mist transition hover:border-white/60 hover:text-bone"
        >
          SKIP INTRO
        </button>
      </div>
    </motion.div>
  );
}
