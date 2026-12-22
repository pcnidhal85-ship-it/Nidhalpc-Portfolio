import { useEffect, useId, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { useFinePointer, useReducedMotionPref } from '../hooks/useMedia';

type Ember = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
};

/**
 * Futuristic Sci-Fi 3D Interactive Portrait:
 * - Materialization sequence on Hero (`scanOnMount`): outline reveal -> subtle initial glitch -> top-to-bottom crimson scan beam + fading wireframe + face tracking brackets -> solid avatar + active energy ring
 * - Subtle post-entrance zero-G floating motion
 * - SVG circular energy rings reacting to pointer & scroll progress
 * - Localized 4–5.5° 3D perspective tilt (opposite cursor direction)
 * - Soft crimson radial spotlight + character-masked specular reflection
 * - Localized SVG displacement liquid-glass lens around the cursor
 * - Subtle ambient crimson particles & misty backdrop behind the character
 */
export default function InteractivePortrait({
  src,
  srcSet,
  sizes,
  alt,
  className = 'h-full',
  fadeBottom = false,
  radius = 195,
  tiltMax = 5.5,
  floatDelay = 0,
  scanOnMount = false,
  enableLiquid = true,
  scrollRingRotate,
  onError,
}: {
  src: string;
  srcSet?: string;
  sizes?: string;
  alt: string;
  className?: string;
  fadeBottom?: boolean;
  radius?: number;
  tiltMax?: number;
  floatDelay?: number;
  scanOnMount?: boolean;
  enableLiquid?: boolean;
  scrollRingRotate?: MotionValue<number>;
  onError?: () => void;
}) {
  const fine = useFinePointer();
  const reduced = useReducedMotionPref();
  const active = !reduced;
  const fineInteractive = fine && !reduced;
  const useLiquid = fineInteractive && enableLiquid;
  const doScan = scanOnMount && !reduced;
  const uid = useId().replace(/:/g, '');
  const filterId = `liquid-lens-${uid}`;

  const stageRef = useRef<HTMLDivElement>(null);
  const atmosphereCanvasRef = useRef<HTMLCanvasElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  const reflectionRef = useRef<HTMLDivElement>(null);
  const liquidLayerRef = useRef<HTMLDivElement>(null);
  const liquidRimRef = useRef<HTMLDivElement>(null);
  const rimEchoRef = useRef<HTMLDivElement>(null);

  // Smooth spring-driven normalized pointer coords (-1 .. 1)
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const px = useSpring(rawX, { stiffness: 115, damping: 22, mass: 0.6 });
  const py = useSpring(rawY, { stiffness: 115, damping: 22, mass: 0.6 });

  // Opposite-direction subtle 3D rotation (4–5.5 deg)
  const rotY = useTransform(px, [-1, 1], [tiltMax, -tiltMax]);
  const rotX = useTransform(py, [-1, 1], [-tiltMax * 0.82, tiltMax * 0.82]);

  // Subtle depth separation for background rim & SVG energy ring
  const depthX = useTransform(px, [-1, 1], [10, -10]);
  const depthY = useTransform(py, [-1, 1], [7, -7]);
  const ringShiftX = useTransform(px, [-1, 1], [-14, 14]);
  const ringShiftY = useTransform(py, [-1, 1], [-10, 10]);

  useEffect(() => {
    if (reduced) return;
    const stage = stageRef.current;
    const canvas = atmosphereCanvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;
    let raf = 0;
    let visible = true;
    let W = 0;
    let H = 0;
    const embers: Ember[] = [];

    const seedEmbers = (w: number, h: number) => {
      embers.length = 0;
      const count = fine ? 18 : 10;
      for (let i = 0; i < count; i++) {
        embers.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.14,
          vy: -0.12 - Math.random() * 0.24,
          r: 1.1 + Math.random() * 2.1,
          alpha: 0.16 + Math.random() * 0.3,
          phase: Math.random() * Math.PI * 2,
        });
      }
    };

    const syncSize = () => {
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = Math.round(stage.clientWidth);
      H = Math.round(stage.clientHeight);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (embers.length === 0) seedEmbers(W, H);
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(stage);

    let pointerInside = false;
    let touchUntil = 0;
    let targetX = W * 0.5;
    let targetY = H * 0.42;
    let sx = targetX;
    let sy = targetY;
    let hoverAlpha = fine ? 0 : 0.45;
    const lensRadius = Math.round(radius * 0.52);

    const tick = (now: number) => {
      if (cancelled || !visible) {
        raf = 0;
        return;
      }

      const t = now * 0.001;

      if (active) {
        const touchActive = !fine && now < touchUntil;
        if (!fine && !touchActive && W > 0 && H > 0) {
          // Subtle autonomous light orbit & breathing tilt on touch devices so overlays stay alive without continuous touch
          targetX = W * (0.5 + Math.sin(t * 0.7) * 0.22);
          targetY = H * (0.38 + Math.cos(t * 0.55) * 0.14);
          rawX.set(Math.sin(t * 0.7) * 0.35);
          rawY.set(Math.cos(t * 0.55) * 0.25);
        }

        const targetAlpha = fine ? (pointerInside ? 1 : 0) : touchActive ? 0.95 : 0.52;
        sx += (targetX - sx) * 0.15;
        sy += (targetY - sy) * 0.15;
        hoverAlpha += (targetAlpha - hoverAlpha) * 0.09;

        const vis = hoverAlpha > 0.005 ? 'visible' : 'hidden';

        if (spotRef.current) {
          spotRef.current.style.visibility = vis;
          spotRef.current.style.opacity = hoverAlpha.toFixed(3);
          if (hoverAlpha > 0.005) {
            spotRef.current.style.background = `radial-gradient(${radius}px circle at ${sx}px ${sy}px, rgba(229,19,43,0.24), rgba(140,12,32,0.10) 48%, transparent 78%)`;
          }
        }

        if (reflectionRef.current) {
          reflectionRef.current.style.visibility = vis;
          reflectionRef.current.style.opacity = (hoverAlpha * 0.78).toFixed(3);
          if (hoverAlpha > 0.005) {
            reflectionRef.current.style.background = `
              radial-gradient(${radius * 0.62}px circle at ${sx}px ${sy}px, rgba(255,236,232,0.22), rgba(255,61,90,0.12) 45%, transparent 72%)
            `;
          }
        }

        if (rimEchoRef.current) {
          rimEchoRef.current.style.visibility = vis;
          rimEchoRef.current.style.opacity = (hoverAlpha * 0.34).toFixed(3);
        }

        if (useLiquid && liquidLayerRef.current) {
          liquidLayerRef.current.style.visibility = vis;
          liquidLayerRef.current.style.opacity = (hoverAlpha * 0.9).toFixed(3);
          if (hoverAlpha > 0.005) {
            const mask = `radial-gradient(${lensRadius}px circle at ${sx}px ${sy}px, black 0%, rgba(0,0,0,0.65) 48%, transparent 100%)`;
            liquidLayerRef.current.style.maskImage = mask;
            liquidLayerRef.current.style.webkitMaskImage = mask;
          }
        }

        if (liquidRimRef.current) {
          liquidRimRef.current.style.visibility = vis;
          liquidRimRef.current.style.opacity = (hoverAlpha * (useLiquid ? 0.55 : 0.35)).toFixed(3);
          if (hoverAlpha > 0.005) {
            liquidRimRef.current.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%)`;
          }
        }
      }

      // Draw subtle slow crimson atmospheric particles reacting gently to pointer / touch
      if (W > 0 && H > 0) {
        ctx.clearRect(0, 0, W, H);
        const reacting = pointerInside || (!fine && now < touchUntil);
        for (let i = 0; i < embers.length; i++) {
          const e = embers[i];
          let reactVx = 0;
          let reactVy = 0;
          if (reacting) {
            const dx = e.x - sx;
            const dy = e.y - sy;
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d > 1 && d < radius * 0.8) {
              const force = (1 - d / (radius * 0.8)) * 0.25;
              reactVx = (dx / d) * force;
              reactVy = (dy / d) * force;
            }
          }
          e.x += e.vx + reactVx + Math.sin(t * 0.8 + e.phase) * 0.14;
          e.y += e.vy + reactVy;
          if (e.y < -8) {
            e.y = H + 8;
            e.x = Math.random() * W;
          }
          if (e.x < -8) e.x = W + 8;
          if (e.x > W + 8) e.x = -8;

          const pulse = 0.6 + 0.4 * Math.sin(t * 1.4 + e.phase);
          const a = e.alpha * pulse;
          const g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r * 2.4);
          g.addColorStop(0, `rgba(255,82,106,${a})`);
          g.addColorStop(0.5, `rgba(229,19,43,${a * 0.4})`);
          g.addColorStop(1, 'rgba(229,19,43,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.r * 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      raf = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!raf && visible) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (!fineInteractive) return;
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;

      if (inside) {
        const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
        const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
        rawX.set(nx);
        rawY.set(ny);
        const lx = ((e.clientX - rect.left) / rect.width) * W;
        const ly = ((e.clientY - rect.top) / rect.height) * H;
        if (!pointerInside) {
          sx = lx;
          sy = ly;
        }
        targetX = lx;
        targetY = ly;
        pointerInside = true;
      } else if (pointerInside) {
        pointerInside = false;
        rawX.set(0);
        rawY.set(0);
      }
    };

    const onTouchReact = (e: PointerEvent) => {
      if (fine || reduced) return;
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
      rawX.set(nx);
      rawY.set(ny);
      targetX = ((e.clientX - rect.left) / rect.width) * W;
      targetY = ((e.clientY - rect.top) / rect.height) * H;
      touchUntil = performance.now() + 1800;
    };

    const onLeave = () => {
      if (pointerInside) {
        pointerInside = false;
        rawX.set(0);
        rawY.set(0);
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (visible) {
        startLoop();
      }
    });
    io.observe(stage);

    if (fineInteractive) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.addEventListener('pointerleave', onLeave);
    } else if (active) {
      stage.addEventListener('pointerdown', onTouchReact, { passive: true });
      stage.addEventListener('pointermove', onTouchReact, { passive: true });
    }
    startLoop();

    return () => {
      cancelled = true;
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      if (fineInteractive) {
        window.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerleave', onLeave);
      } else if (active) {
        stage.removeEventListener('pointerdown', onTouchReact);
        stage.removeEventListener('pointermove', onTouchReact);
      }
    };
  }, [active, fine, fineInteractive, reduced, radius, useLiquid, rawX, rawY]);

  const bottomMaskClass = fadeBottom ? '[mask-image:linear-gradient(to_bottom,black_62%,transparent_97%)]' : '';
  const charMaskStyle = {
    WebkitMaskImage: `url(${src})`,
    maskImage: `url(${src})`,
    WebkitMaskSize: '100% 100%',
    maskSize: '100% 100%',
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
  } as const;

  const lensRadius = Math.round(radius * 0.52);

  return (
    <motion.div
      ref={stageRef}
      className={`touch-pan-y absolute bottom-0 left-1/2 w-fit -translate-x-1/2 [transform-style:preserve-3d] ${className}`}
      style={active ? { rotateY: rotY, rotateX: rotX, transformPerspective: 1100 } : undefined}
    >
      {/* Static SVG displacement filter for localized liquid-glass refraction */}
      {useLiquid && (
        <svg className="pointer-events-none absolute h-0 w-0" aria-hidden>
          <defs>
            <filter id={filterId} x="-8%" y="-8%" width="116%" height="116%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.018 0.024"
                numOctaves="2"
                seed="7"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="14"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
      )}

      {/* Gentle post-entrance floating motion */}
      <motion.div
        className="relative h-full w-fit [transform-style:preserve-3d]"
        animate={reduced ? undefined : { y: [0, -6, 0] }}
        transition={
          reduced
            ? undefined
            : { duration: 6, delay: floatDelay, repeat: Infinity, ease: 'easeInOut' }
        }
      >
        {/* 1) Atmospheric glow, smoky haze & reactive crimson particles behind character */}
        {!reduced && (
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-x-12 -bottom-4 -top-8 overflow-visible"
            style={{ transform: 'translateZ(-40px)' }}
          >
            <motion.div
              className="absolute inset-4 rounded-full bg-[radial-gradient(closest-side,rgba(229,19,43,0.22),rgba(110,12,28,0.08)_58%,transparent)] blur-2xl"
              animate={{ opacity: [0.65, 0.95, 0.65], scale: [0.97, 1.04, 0.97] }}
              transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.div
              className="absolute inset-0 rounded-full opacity-35 blur-3xl"
              style={{
                background:
                  'radial-gradient(45% 40% at 35% 35%, rgba(255,61,90,0.16), transparent 70%), radial-gradient(50% 45% at 68% 60%, rgba(120,20,60,0.18), transparent 72%)',
              }}
              animate={{ x: [-6, 8, -6], y: [4, -6, 4] }}
              transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
            />
            <canvas ref={atmosphereCanvasRef} className="absolute inset-0 h-full w-full" />
          </div>
        )}

        {/* 2) Circular SVG Energy Rings behind the character (activate after reveal & react to pointer + scroll) */}
        {!reduced && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-[34%] -translate-x-1/2 -translate-y-1/2"
            style={{
              width: '104%',
              aspectRatio: '1 / 1',
              transform: 'translateZ(-28px)',
              x: active ? ringShiftX : undefined,
              y: active ? ringShiftY : undefined,
              rotate: scrollRingRotate,
            }}
            initial={doScan ? { opacity: 0, scale: 0.72 } : { opacity: 0.85, scale: 1 }}
            animate={{ opacity: 0.9, scale: 1 }}
            transition={{ duration: 1.0, delay: doScan ? 0.65 : 0, ease: [0.22, 1, 0.36, 1] }}
          >
            <svg viewBox="0 0 400 400" className="h-full w-full overflow-visible">
              {/* Outer fine dashed HUD ring */}
              <motion.g
                style={{ originX: '200px', originY: '200px' }}
                animate={{ rotate: 360 }}
                transition={{ duration: 42, repeat: Infinity, ease: 'linear' }}
              >
                <circle
                  cx="200"
                  cy="200"
                  r="186"
                  fill="none"
                  stroke="#ff3d5a"
                  strokeOpacity="0.24"
                  strokeWidth="1"
                  strokeDasharray="4 10"
                />
                <circle cx="200" cy="14" r="2.5" fill="#ff3d5a" fillOpacity="0.7" />
                <circle cx="200" cy="386" r="2.5" fill="#ff3d5a" fillOpacity="0.45" />
              </motion.g>

              {/* Mid segmented crimson energy arc */}
              <motion.g
                style={{ originX: '200px', originY: '200px' }}
                animate={{ rotate: -360 }}
                transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
              >
                <circle
                  cx="200"
                  cy="200"
                  r="164"
                  fill="none"
                  stroke="#e5132b"
                  strokeOpacity="0.45"
                  strokeWidth="1.6"
                  strokeDasharray="85 165 40 120"
                  strokeLinecap="round"
                />
              </motion.g>

              {/* Inner faint white calibration ring */}
              <circle
                cx="200"
                cy="200"
                r="142"
                fill="none"
                stroke="#f4f1ec"
                strokeOpacity="0.09"
                strokeWidth="0.8"
                strokeDasharray="2 16"
              />
            </svg>
          </motion.div>
        )}

        {/* 3) Subtle 3D crimson depth rim echo on pointer/touch move */}
        {active && (
          <motion.div
            ref={rimEchoRef}
            aria-hidden
            className={`pointer-events-none absolute inset-0 opacity-0 ${bottomMaskClass}`}
            style={{ x: depthX, y: depthY, translateZ: -14 }}
          >
            <img
              src={src}
              srcSet={srcSet}
              sizes={sizes}
              alt=""
              className="h-full w-auto max-w-none select-none object-contain object-bottom [filter:sepia(1)_hue-rotate(-45deg)_saturate(3.5)_brightness(0.75)_blur(3px)]"
            />
          </motion.div>
        )}

        {/* 4) Holographic Outline Brief Reveal (during initial Hero materialization only) */}
        {doScan && (
          <motion.div
            aria-hidden
            className={`pointer-events-none absolute inset-0 ${bottomMaskClass}`}
            style={{ transform: 'translateZ(12px)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.85, 0.4, 0], x: [0, -3, 2, 0] }}
            transition={{ duration: 0.95, delay: 0.12, times: [0, 0.3, 0.65, 1] }}
          >
            <img
              src={src}
              srcSet={srcSet}
              sizes={sizes}
              alt=""
              className="h-full w-auto max-w-none select-none object-contain object-bottom [filter:sepia(1)_hue-rotate(-50deg)_saturate(5)_brightness(1.25)_contrast(1.4)_blur(1px)]"
            />
          </motion.div>
        )}

        {/* 5) Main Crisp Portrait + Initial Subtle Glitch Micro-Reveal */}
        <motion.div
          className={`relative h-full w-fit [transform-style:preserve-3d] ${bottomMaskClass}`}
          style={active ? { transform: 'translateZ(18px)' } : undefined}
          initial={doScan ? { opacity: 0, scale: 0.95 } : false}
          animate={
            doScan
              ? { opacity: [0, 0.72, 1], scale: [0.95, 0.99, 1], x: [0, 3, -2, 0] }
              : { opacity: 1, scale: 1 }
          }
          transition={
            doScan
              ? { duration: 1.05, delay: 0.25, times: [0, 0.55, 1], ease: [0.22, 1, 0.36, 1] }
              : undefined
          }
        >
          <img
            src={src}
            srcSet={srcSet}
            sizes={sizes}
            alt={alt}
            loading={fadeBottom ? undefined : 'lazy'}
            onError={onError}
            className="relative block h-full w-auto max-w-none object-contain object-bottom drop-shadow-[0_28px_56px_rgba(0,0,0,0.75)]"
          />

          {/* Localized liquid-glass refraction lens (follows cursor, strictly masked) */}
          {useLiquid && (
            <div ref={liquidLayerRef} aria-hidden className="pointer-events-none absolute inset-0 opacity-0">
              <img
                src={src}
                srcSet={srcSet}
                sizes={sizes}
                alt=""
                className="block h-full w-auto max-w-none select-none object-contain object-bottom"
                style={{ filter: `url(#${filterId})` }}
              />
            </div>
          )}

          {/* Character-masked soft studio reflection responding to pointer/touch */}
          {active && (
            <div aria-hidden className="pointer-events-none absolute inset-0" style={charMaskStyle}>
              <div ref={reflectionRef} className="absolute inset-0 opacity-0 mix-blend-screen" />
            </div>
          )}

          {/* 6) Initial Scanning Sequence: brief wireframe grid + face tracking brackets + top-to-bottom crimson beam */}
          {doScan && (
            <>
              {/* Brief character-masked wireframe grid that fades out completely once scan finishes */}
              <motion.div
                aria-hidden
                className="pointer-events-none absolute inset-0 mix-blend-screen"
                style={charMaskStyle}
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.75, 0.5, 0] }}
                transition={{ duration: 1.55, delay: 0.32, times: [0, 0.25, 0.72, 1] }}
              >
                <div className="h-full w-full [background-image:linear-gradient(to_right,rgba(255,61,90,0.34)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,61,90,0.34)_1px,transparent_1px)] [background-size:18px_18px]" />
              </motion.div>

              {/* Thin crimson scan beam gliding top-to-bottom across character */}
              <motion.div
                aria-hidden
                className="pointer-events-none absolute inset-x-[-6%] h-14 mix-blend-screen"
                style={{
                  background:
                    'linear-gradient(180deg, transparent 0%, rgba(229,19,43,0.18) 38%, rgba(255,61,90,0.92) 50%, rgba(244,241,236,0.75) 51%, rgba(229,19,43,0.16) 64%, transparent 100%)',
                }}
                initial={{ top: '-10%', opacity: 0 }}
                animate={{ top: ['-8%', '96%'], opacity: [0, 1, 1, 0] }}
                transition={{ duration: 1.45, delay: 0.35, times: [0, 0.12, 0.85, 1], ease: 'easeInOut' }}
              />

              {/* Brief face-region tracking brackets during scan */}
              <motion.div
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-[22%] h-[19%] w-[34%] -translate-x-1/2"
                initial={{ opacity: 0, scale: 1.18 }}
                animate={{ opacity: [0, 0.9, 0.9, 0], scale: [1.18, 1, 1, 0.96] }}
                transition={{ duration: 1.5, delay: 0.4, times: [0, 0.2, 0.75, 1] }}
              >
                <span className="absolute left-0 top-0 h-3 w-3 border-l border-t border-crimson-2/85" />
                <span className="absolute right-0 top-0 h-3 w-3 border-r border-t border-crimson-2/85" />
                <span className="absolute bottom-0 left-0 h-3 w-3 border-b border-l border-crimson-2/85" />
                <span className="absolute bottom-0 right-0 h-3 w-3 border-b border-r border-crimson-2/85" />
              </motion.div>
            </>
          )}
        </motion.div>

        {/* 7) Localized crimson radial spotlight + liquid-lens glass rim */}
        {active && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{ transform: 'translateZ(26px)' }}
          >
            <div ref={spotRef} className="pointer-events-none absolute inset-0 opacity-0 mix-blend-screen" />
            <div
              ref={liquidRimRef}
              className="pointer-events-none absolute left-0 top-0 rounded-full opacity-0"
              style={{
                width: lensRadius * 1.45,
                height: lensRadius * 1.45,
                background:
                  'radial-gradient(circle, rgba(255,255,255,0.06) 0%, rgba(255,61,90,0.08) 65%, transparent 75%)',
                boxShadow: 'inset 0 0 18px rgba(255,244,236,0.12)',
              }}
            />
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
