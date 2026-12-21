import { useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { education, experience, profile, seasons } from '../data/portfolio';
import { useReducedMotionPref } from '../hooks/useMedia';
import { EASE, SectionHeading } from './fx';
import InteractivePortrait from './InteractivePortrait';

export default function About() {
  const [imgFailed, setImgFailed] = useState(false);
  const reduced = useReducedMotionPref();
  const cardRef = useRef<HTMLDivElement>(null);
  const aboutPortrait = profile.portrait.aboutSrc || profile.portrait.src;

  // Scroll-controlled transition settling the portrait into the About frame
  const { scrollYProgress } = useScroll({ target: cardRef, offset: ['start end', 'center center'] });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.5 });
  const cardY = useTransform(smoothProgress, [0, 1], [34, 0]);
  const cardScale = useTransform(smoothProgress, [0, 1], [0.93, 1]);
  const cardOpacity = useTransform(smoothProgress, [0, 0.85], [0.25, 1]);
  const portraitSettleY = useTransform(smoothProgress, [0, 1], [-16, 0]);
  const backdropY = useTransform(smoothProgress, [0, 1], [14, 0]);
  const seasonRange =
    seasons.length > 0
      ? `S${String(seasons[0].number).padStart(2, '0')}–S${String(seasons[seasons.length - 1].number).padStart(2, '0')}`
      : 'S01';

  const facts = [
    { k: 'Now', v: profile.about.currentRole, s: `${education[0].school} · ${education[0].score}` },
    { k: 'Training', v: `${experience[0].role}, ${experience[0].company}`, s: experience[0].period },
    { k: profile.about.primarySkillLabel, v: profile.about.primarySkillValue, s: profile.about.primarySkillDetail },
    { k: 'Based in', v: profile.location, s: profile.country },
  ];

  return (
    <>
      <SectionHeading kicker="The Pilot" title="About Me" />
      <div className="gutter grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
        <motion.div
          ref={cardRef}
          className="mx-auto w-full max-w-md lg:max-w-none"
          style={reduced ? undefined : { y: cardY, scale: cardScale, opacity: cardOpacity }}
        >
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl ring-1 ring-white/10">
            <motion.div
              aria-hidden
              className="absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_30%,#5a0b1b,#14060a_60%,#07070a)]"
              style={reduced ? undefined : { y: backdropY }}
            />
            <div className="absolute inset-0 opacity-50 [background-image:repeating-linear-gradient(90deg,rgba(255,255,255,0.03)_0px,rgba(255,255,255,0.03)_1px,transparent_1px,transparent_28px)]" />
            <motion.div className="absolute inset-0" style={reduced ? undefined : { y: portraitSettleY }}>
              {aboutPortrait && !imgFailed ? (
                <InteractivePortrait
                  src={aboutPortrait}
                  srcSet={profile.portrait.srcSet}
                  sizes="(max-width: 1024px) 90vw, 40vw"
                  alt={profile.portrait.alt}
                  className="h-[92%]"
                  radius={170}
                  tiltMax={5}
                  onError={() => setImgFailed(true)}
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center pb-12 text-center">
                  <span className="select-none font-display text-[clamp(7rem,18vw,11rem)] leading-none text-white/[0.12]">{profile.brandInitial}</span>
                  <span className="mt-2 text-[10px] font-bold uppercase tracking-[0.34em] text-mist/70">{profile.role}</span>
                </div>
              )}
            </motion.div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/90 to-transparent" />
            <div aria-hidden className="pointer-events-none absolute inset-3">
              <span className="absolute left-0 top-0 h-3 w-3 border-l border-t border-crimson-2/50" />
              <span className="absolute right-0 top-0 h-3 w-3 border-r border-t border-crimson-2/50" />
              <span className="absolute left-5 top-0 -translate-y-1/2 font-mono text-[9px] tracking-[0.24em] text-mist/75">
                SUBJECT // {profile.displayName.toUpperCase()}
              </span>
            </div>
            <div className="pointer-events-none absolute bottom-5 left-5 right-5 flex items-end justify-between">
              <div>
                <p className="text-[10px] font-bold tracking-[0.3em] text-crimson-2">STARRING</p>
                <p className="font-display text-3xl leading-none text-bone">{profile.displayName}</p>
              </div>
              <span className="rounded border border-white/30 px-1.5 text-[10px] font-bold text-bone">{seasonRange}</span>
            </div>
          </div>
        </motion.div>

        <div>
          <motion.p
            className="font-serif text-[clamp(1.6rem,3.2vw,2.6rem)] italic leading-[1.15] text-bone"
            initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: EASE }}
          >
            “{profile.aboutParagraph || profile.intro}”
          </motion.p>
          <p className="mt-4 text-sm text-mist">— {profile.fullName}</p>

          <motion.dl
            className="mt-10 grid gap-px overflow-hidden rounded-xl bg-white/10 sm:grid-cols-2"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            transition={{ staggerChildren: 0.08 }}
          >
            {facts.map((f) => (
              <motion.div
                key={f.k}
                className="bg-ink-2 p-5"
                variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } }}
              >
                <dt className="text-[10px] font-bold uppercase tracking-[0.28em] text-smoke">{f.k}</dt>
                <dd className="mt-2 text-base font-semibold text-bone">{f.v}</dd>
                <dd className="mt-0.5 text-xs text-mist">{f.s}</dd>
              </motion.div>
            ))}
          </motion.dl>

          <div className="mt-8">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.28em] text-smoke">Interests</p>
            <div className="flex flex-wrap gap-2">
              {profile.interests.map((i) => (
                <span key={i} className="glass rounded-full px-3 py-1.5 text-xs font-medium text-bone">
                  {i}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
