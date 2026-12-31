'use client';

import { motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/components/motion/usePrefersReducedMotion';
import { EASE_INSTITUTIONAL } from '@/components/motion/CinematicReveal';

interface CinematicHeadlineProps {
  before: string;
  emphasis: string;
  after?: string;
  className?: string;
  delay?: number;
}

export function CinematicHeadline({
  before,
  emphasis,
  after = '',
  className = '',
  delay = 0.25,
}: CinematicHeadlineProps) {
  const prefersReduced = usePrefersReducedMotion();
  const words = `${before} ${emphasis} ${after}`.trim().split(/\s+/);

  if (prefersReduced) {
    return (
      <h1 className={className}>
        {before}{' '}
        <em className="italic font-normal text-champagne">{emphasis}</em>
        {after ? ` ${after}` : ''}
      </h1>
    );
  }

  return (
    <motion.h1
      className={className}
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: 0.08, delayChildren: delay } },
      }}
      aria-label={`${before} ${emphasis} ${after}`.trim()}
    >
      {words.map((word, i) => {
        const isEmphasis = emphasis.split(/\s+/).includes(word);
        return (
          <motion.span
            key={`${word}-${i}`}
            aria-hidden="true"
            className={`inline-block will-change-transform ${isEmphasis ? 'italic font-normal text-champagne' : ''}`}
            variants={{
              hidden: { opacity: 0, y: 34, rotateX: -28, filter: 'blur(8px)' },
              visible: {
                opacity: 1,
                y: 0,
                rotateX: 0,
                filter: 'blur(0px)',
                transition: { duration: 0.9, ease: EASE_INSTITUTIONAL },
              },
            }}
          >
            {word}
            {i < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        );
      })}
    </motion.h1>
  );
}
