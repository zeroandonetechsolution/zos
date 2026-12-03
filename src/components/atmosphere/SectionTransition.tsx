'use client';

import { motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/components/motion/usePrefersReducedMotion';

interface SectionTransitionProps {
  className?: string;
  /** Add a tiny orbital node at the center of the rule. */
  ornament?: boolean;
  /** Accent color variant. */
  tone?: 'gold' | 'teal';
}

/**
 * Section transition: a fine hairline with soft fade plus an optional celestial
 * ornament. Provides gentle scroll-triggered storytelling between sections
 * without competing with content. Reduced-motion safe.
 */
export function SectionTransition({
  className = '',
  ornament = true,
  tone = 'gold',
}: SectionTransitionProps) {
  const prefersReduced = usePrefersReducedMotion();
  const stroke = tone === 'teal' ? '#00A6A6' : '#C6A15B';
  const accent = tone === 'teal' ? '#9FE0E0' : '#E5C47A';

  return (
    <motion.div
      aria-hidden="true"
      initial={prefersReduced ? false : { opacity: 0, scaleX: 0.6 }}
      whileInView={{ opacity: 1, scaleX: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: prefersReduced ? 0 : 0.9, ease: [0.22, 1, 0.36, 1] }}
      className={`pointer-events-none relative mx-auto flex h-px w-full max-w-[1440px] items-center justify-center px-4 sm:px-8 ${className}`}
      style={{
        background: `linear-gradient(90deg, transparent, ${stroke}33 30%, ${stroke}66 50%, ${stroke}33 70%, transparent)`,
      }}
    >
      {ornament && (
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" className="absolute">
          <circle cx="11" cy="11" r="10" stroke={stroke} strokeOpacity="0.4" strokeWidth="0.6" />
          <path d="M11 5 L15 11 L11 17 L7 11 Z" stroke={accent} strokeOpacity="0.55" strokeWidth="0.7" />
          <circle cx="11" cy="11" r="1.4" fill={accent} fillOpacity="0.7" />
        </svg>
      )}
    </motion.div>
  );
}
