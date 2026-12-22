import { useRef, useState } from 'react';
import { motion, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { certifications, profile, projects, type ProfileId } from '../data/portfolio';
import { useFinePointer, useReducedMotionPref } from '../hooks/useMedia';
import { useSmoothScroll } from '../hooks/smoothScroll';
import { EASE, Magnetic, Particles } from './fx';
import InteractivePortrait from './InteractivePortrait';
import { SeriesMark } from './Poster';

const container = { hidden: {}, show: { transition: { staggerChildren: 0.09, delayChildren: 0.25 } } };
const item = {
  hidden: { opacity: 0, y: 28, filter: 'blur(10px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.9, ease: EASE } },
};

export default function Hero({ onPlay, onResume, profileId }: { onPlay: () => void; onResume: () => void; profileId: ProfileId }) {
  const ref = useRef<HTMLElement>(null);
  const fine = useFinePointer();
  const reduced = useReducedMotionPref();
  const { scrollTo } = useSmoothScroll();
  const [imgFailed, setImgFailed] = useState(false);
  const heroPortrait = profile.portrait.heroSrc || profile.portrait.src;

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', '-14%']);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1, 0.88]);
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '12%']);
  const ringY = useTransform(scrollYProgress, [0, 1], ['0%', '-6%']);
  const ringScrollRotate = useTransform(scrollYProgress, [0, 1], [0, 32]);
  const panelSlowY = useTransform(scrollYProgress, [0, 1], [0, -24]);
  const panelFastY = useTransform(scrollYProgress, [0, 1], [0, -46]);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '-30%']);
  const fade = useTransform(scrollYProgress, [0, 0.78], [1, 0]);
  const blackout = useTransform(scrollYProgress, [0.35, 1], [0, 1]);

  // pointer parallax (desktop)
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useSpring(mx, { stiffness: 60, damping: 18 });
  const py = useSpring(my, { stiffness: 60, damping: 18 });
  const imgShiftX = useTransform(px, [-1, 1], [-8, 8]);
  const chipX = useTransform(px, [-1, 1], [18, -18]);
  const chipY = useTransform(py, [-1, 1], [12, -12]);
  const glowX = useTransform(px, [-1, 1], ['-6%', '6%']);

  const meta = [
    profile.hero.periodLabel,
    profile.hero.educationLabel,
    `${projects.length} Originals`,
    ...(certifications.length > 0 ? [`${certifications.length} Certifications`] : [profile.role]),
  ];

  const hudPanels = [
    {
      kicker: 'CORE · STACK',
      title: 'Python / Django',
      sub: 'Web Development',
      pos: 'left-[4%] top-[34%] lg:left-[-2%]',
      depth: 1,
      scrollOffset: panelSlowY,
      progress: 0.82,
    },
    {
      kicker: 'WEB · REACT',
      title: 'Available',
      sub: 'For Opportunities',
      pos: 'right-[4%] top-[16%] lg:right-[0%]',
      depth: -1,
      scrollOffset: panelFastY,
      statusDot: true,
    },
    {
      kicker: `BUILDS · ${projects.length}`,
      title: `${projects[0].title} · ${projects[2].title}`,
      sub: projects[1].title,
      pos: 'right-[4%] bottom-[22%] lg:right-[2%]',
      depth: 0.7,
      scrollOffset: panelSlowY,
    },
  ];

  return (
    <section
      id="top"
      ref={ref}
      className="relative min-h-[100svh] overflow-hidden"
      onPointerMove={(e) => {
        if (!fine) return;
        mx.set((e.clientX / window.innerWidth) * 2 - 1);
        my.set((e.clientY / window.innerHeight) * 2 - 1);
      }}
    >
      {/* atmosphere */}
      <motion.div aria-hidden className="absolute inset-0" style={reduced ? undefined : { x: glowX, y: bgY }}>
        <div className="absolute right-[-10%] top-[-10%] h-[90vh] w-[80vw] rounded-full bg-[radial-gradient(closest-side,rgba(229,19,43,0.38),rgba(229,19,43,0.08)_55%,transparent)] blur-2xl lg:right-[-4%] lg:w-[60vw]" />
        <div className="absolute bottom-[-20%] left-[-10%] h-[70vh] w-[60vw] rounded-full bg-[radial-gradient(closest-side,rgba(90,20,120,0.25),transparent)] blur-2xl" />
      </motion.div>
      <Particles className="z-[1]" />
      <div aria-hidden className="absolute inset-0 z-[1] overflow-hidden">
        <span className="light-streak left-[40%] top-[22%] w-[50vw]" style={{ animationDelay: '1.2s' }} />
        <span className="light-streak left-[30%] top-[64%] w-[40vw]" style={{ animationDelay: '3.6s' }} />
        <span className="light-streak left-[55%] top-[44%] w-[30vw]" style={{ animationDelay: '5.2s' }} />
      </div>

      {/* portrait */}
      <motion.div
        className="absolute inset-x-0 top-12 z-[2] flex h-[64svh] items-end justify-center sm:h-[70svh] lg:bottom-0 lg:left-auto lg:right-[3vw] lg:top-20 lg:h-auto lg:w-[54vw] xl:right-[6vw] xl:w-[48vw]"
        style={reduced ? undefined : { y: imgY, scale: imgScale, opacity: fade }}
      >
        <motion.div
          className="relative h-full w-full lg:h-[86vh]"
          style={reduced ? undefined : { x: imgShiftX }}
          initial={reduced ? false : { opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9, ease: EASE }}
        >
          {/* Compact mobile HUD telemetry bar (clear of face & navbar) */}
          <div aria-hidden className="pointer-events-none absolute inset-x-4 top-6 flex items-center justify-between md:hidden">
            <span className="font-mono text-[9px] tracking-[0.22em] text-mist/75">
              SYS // {profile.displayName.toUpperCase()}
            </span>
            <span className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.2em] text-crimson-2/85">
              <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-crimson-2" />
              PYTHON DEV
            </span>
          </div>

          {/* Minimal holographic HUD corner brackets around portrait stage (clear of face) */}
          <div aria-hidden className="pointer-events-none absolute inset-x-[6%] inset-y-[6%] hidden md:block">
            <span className="absolute left-0 top-0 h-4 w-4 border-l border-t border-crimson-2/45" />
            <span className="absolute right-0 top-0 h-4 w-4 border-r border-t border-crimson-2/45" />
            <span className="absolute bottom-0 left-0 h-4 w-4 border-b border-l border-white/20" />
            <span className="absolute bottom-0 right-0 h-4 w-4 border-b border-r border-white/20" />

            <span className="absolute left-6 top-0 -translate-y-1/2 font-mono text-[9px] tracking-[0.26em] text-mist/70">
              SYSTEM // {profile.displayName.toUpperCase()}
            </span>
            <span className="absolute right-6 top-0 -translate-y-1/2 font-mono text-[9px] tracking-[0.26em] text-crimson-2/80">
              ROLE // PYTHON DEV
            </span>
            <span className="absolute bottom-0 left-6 translate-y-1/2 font-mono text-[9px] tracking-[0.24em] text-smoke">
              LOC // {profile.location.toUpperCase()}
            </span>
          </div>

          {/* rim light ring */}
          <motion.div
            aria-hidden
            style={reduced ? undefined : { y: ringY }}
            className="absolute bottom-[8%] left-1/2 h-[78%] w-[78%] -translate-x-1/2 rounded-full border border-crimson-2/20 shadow-[0_0_120px_rgba(229,19,43,0.35),inset_0_0_80px_rgba(229,19,43,0.18)]"
          />
          {heroPortrait && !imgFailed ? (
            <InteractivePortrait
              src={heroPortrait}
              srcSet={profile.portrait.srcSet}
              sizes="(max-width: 1024px) 100vw, 54vw"
              alt={profile.portrait.alt}
              className="h-full"
              fadeBottom
              radius={195}
              tiltMax={5.5}
              floatDelay={1.55}
              scanOnMount
              scrollRingRotate={reduced ? undefined : ringScrollRotate}
              onError={() => setImgFailed(true)}
            />
          ) : (
            <div aria-hidden className="absolute inset-0 flex items-center justify-center">
              <span className="select-none font-display text-[clamp(10rem,24vw,20rem)] leading-none text-white/[0.06]">{profile.brandInitial}</span>
            </div>
          )}
          {/* crimson rim light on the image edge */}
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_80%_30%,rgba(255,61,90,0.16),transparent_70%)] mix-blend-screen" />

          {/* floating holographic HUD panels (hidden on mobile to stay uncluttered) */}
          {hudPanels.map((p, i) => (
            <HudPanel key={p.kicker} {...p} index={i} mx={chipX} my={chipY} reduced={reduced} />
          ))}
        </motion.div>
      </motion.div>

      {/* readability gradients */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[40svh] z-[3] h-[36svh] bg-gradient-to-b from-transparent via-ink/70 to-ink lg:hidden" />
      <div aria-hidden className="pointer-events-none absolute inset-0 z-[3] hidden bg-[linear-gradient(90deg,var(--color-ink)_0%,rgba(7,7,10,0.7)_32%,transparent_58%)] lg:block" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-48 bg-gradient-to-t from-ink to-transparent" />

      {/* copy */}
      <motion.div
        className="gutter relative z-[4] flex min-h-[100svh] flex-col justify-end pb-14 pt-[46svh] sm:pb-20 sm:pt-[52svh] lg:max-w-[52vw] lg:justify-center lg:pb-0 lg:pt-24"
        style={reduced ? undefined : { y: textY, opacity: fade }}
        variants={container}
        initial="hidden"
        animate="show"
      >
        <motion.div variants={item} className="mb-3 text-lg">
          <SeriesMark />
        </motion.div>
        <motion.h1 variants={item} className="font-display leading-[0.82] tracking-[0.02em] text-bone" style={{ fontSize: 'clamp(3.2rem, 12vw, 11rem)' }}>
          <span className="shimmer-text">{profile.firstName}</span>
        </motion.h1>
        <motion.p variants={item} className="mt-1 font-sans text-xs font-bold tracking-[0.42em] text-crimson-2 sm:text-base sm:tracking-[0.62em]">
          {profile.seriesTag}
        </motion.p>

        <motion.div variants={item} className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px] font-medium text-mist">
          <span className="rounded border border-white/25 px-1.5 py-px text-[10px] font-bold tracking-wider text-bone">{profile.hero.badge}</span>
          {meta.map((m, i) => (
            <span key={m} className="flex items-center gap-3">
              {i > 0 && <span className="h-1 w-1 rounded-full bg-smoke" />}
              {m}
            </span>
          ))}
        </motion.div>

        <motion.p variants={item} className="mt-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-bone/90 sm:text-xs sm:tracking-[0.34em]">
          {profile.tagline.join(' • ')}
        </motion.p>

        <motion.p variants={item} className="mt-4 max-w-xl text-[15px] leading-relaxed text-bone/80 sm:text-base">
          {profile.intro}
        </motion.p>

        <motion.div variants={item} className="mt-8 flex flex-wrap items-center gap-3">
          <Magnetic>
            <button
              type="button"
              data-cursor="play"
              onClick={onPlay}
              className="flex min-h-12 items-center gap-3 rounded-md bg-bone px-6 py-3 text-[15px] font-bold text-ink transition hover:bg-white sm:px-8"
            >
              <span className="text-lg">▶</span> Play Intro
            </button>
          </Magnetic>
          <Magnetic>
            {profileId === 'recruiter' ? (
              <button type="button" onClick={onResume} className="glass flex min-h-12 items-center gap-3 rounded-md px-6 py-3 text-[15px] font-semibold text-bone transition hover:bg-white/15 sm:px-8">
                <span className="text-lg">⤓</span> View Resume
              </button>
            ) : (
              <button
                type="button"
                onClick={() => scrollTo('#originals')}
                className="glass flex min-h-12 items-center gap-3 rounded-md px-6 py-3 text-[15px] font-semibold text-bone transition hover:bg-white/15 sm:px-8"
              >
                <span className="text-xl leading-none">＋</span> My Work
              </button>
            )}
          </Magnetic>
          <button
            type="button"
            onClick={() => scrollTo('#about')}
            aria-label="More info"
            className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 text-lg text-bone transition hover:border-bone hover:bg-white/10"
          >
            ⓘ
          </button>
        </motion.div>
      </motion.div>

      <motion.div aria-hidden className="pointer-events-none absolute inset-0 z-[5] bg-ink" style={{ opacity: blackout }} />
    </section>
  );
}

type MV = MotionValue<number>;

function HudPanel({
  kicker,
  title,
  sub,
  pos,
  depth,
  scrollOffset,
  progress,
  statusDot,
  index,
  mx,
  my,
  reduced,
}: {
  kicker: string;
  title: string;
  sub: string;
  pos: string;
  depth: number;
  scrollOffset: MV;
  progress?: number;
  statusDot?: boolean;
  index: number;
  mx: MV;
  my: MV;
  reduced: boolean;
}) {
  const x = useTransform(mx, (n: number) => n * depth);
  const y = useTransform([my, scrollOffset], ([n, sy]: number[]) => n * depth + sy);
  return (
    <motion.div
      aria-hidden
      className={`glass pointer-events-none absolute hidden rounded-xl border border-white/10 px-4 py-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.45)] md:block ${pos}`}
      style={reduced ? undefined : { x, y }}
      initial={reduced ? false : { opacity: 0, filter: 'blur(6px)' }}
      animate={{ opacity: 1, filter: 'blur(0px)' }}
      transition={{ duration: 0.85, delay: 1.05 + index * 0.16, ease: EASE }}
    >
      <span className="absolute left-0 top-0 h-2 w-2 rounded-tl border-l border-t border-crimson-2/70" />
      <span className="absolute bottom-0 right-0 h-2 w-2 rounded-br border-b border-r border-crimson-2/70" />
      <motion.div
        animate={reduced ? undefined : { y: [0, -5, 0] }}
        transition={reduced ? undefined : { duration: 5 + index, repeat: Infinity, ease: 'easeInOut' }}
      >
        <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.24em] text-crimson-2">
          {statusDot && <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-crimson-2" />}
          {kicker}
        </p>
        <p className="mt-0.5 text-sm font-semibold text-bone">{title}</p>
        <p className="text-[10px] uppercase tracking-[0.18em] text-mist">{sub}</p>
        {progress !== undefined && (
          <div className="mt-1.5 h-[2px] w-24 overflow-hidden rounded bg-white/10">
            <motion.div
              className="h-full origin-left bg-crimson-2"
              initial={reduced ? { scaleX: progress } : { scaleX: 0 }}
              animate={{ scaleX: progress }}
              transition={{ duration: 1.2, delay: 1.35, ease: EASE }}
            />
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
