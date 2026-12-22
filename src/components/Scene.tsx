import { useRef, type ReactNode } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useTrackProgress } from '../hooks/sectionProgress';
import { useReducedMotionPref } from '../hooks/useMedia';
import { EASE } from './fx';

/**
 * A section of the series. Fades up out of black with a subtle futuristic HUD scan line,
 * light sweep, micro-settle transition, and reports viewing progress for Continue Exploring.
 */
export default function Scene({ id, children, className = '' }: { id: string; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotionPref();
  useTrackProgress(id, ref);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.68'] });
  const opacity = useTransform(scrollYProgress, [0, 1], [0.15, 1]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.97, 1]);

  return (
    <motion.section
      id={id}
      ref={ref}
      style={reduced || id === 'originals' ? undefined : { opacity, scale }}
      className={`relative scroll-mt-16 overflow-x-clip py-16 sm:py-24 ${className}`}
    >
      {/* Subtle futuristic HUD divider line + crimson light sweep on section enter */}
      {!reduced && id !== 'originals' && (
        <div aria-hidden className="gutter pointer-events-none mb-8 overflow-hidden">
          <div className="relative h-px w-full">
            <motion.div
              className="h-full w-full origin-center bg-gradient-to-r from-transparent via-crimson-2/40 to-transparent"
              initial={{ scaleX: 0, opacity: 0 }}
              whileInView={{ scaleX: 1, opacity: 1 }}
              viewport={{ once: true, margin: '-6% 0px' }}
              transition={{ duration: 0.75, ease: EASE }}
            />
            <motion.div
              className="absolute top-0 h-px w-28 bg-gradient-to-r from-transparent via-crimson-2 to-transparent"
              initial={{ left: '-10%', opacity: 0 }}
              whileInView={{ left: '105%', opacity: [0, 0.9, 0] }}
              viewport={{ once: true, margin: '-6% 0px' }}
              transition={{ duration: 1.0, delay: 0.15, ease: 'easeInOut' }}
            />
          </div>
        </div>
      )}

      {id === 'originals' ? (
        children
      ) : (
        <motion.div
          initial={reduced ? false : { opacity: 0.85, x: -3 }}
          whileInView={reduced ? undefined : { opacity: 1, x: [-3, 2, 0] }}
          viewport={{ once: true, margin: '-4% 0px' }}
          transition={{ duration: 0.38, ease: EASE }}
        >
          {children}
        </motion.div>
      )}
    </motion.section>
  );
}
