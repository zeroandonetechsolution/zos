'use client';

import { motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/components/motion/usePrefersReducedMotion';

/**
 * Illuminated pathway visualization for Careers.
 *
 * A gently ascending branching path with glowing milestone nodes and soft
 * light. Human-centered, abstract, reduced-motion safe.
 */

interface IlluminatedPathProps {
  className?: string;
}

const MILESTONES = [
  { x: 80, y: 300 },
  { x: 240, y: 250 },
  { x: 400, y: 270 },
  { x: 560, y: 190 },
  { x: 720, y: 150 },
  { x: 880, y: 90 },
];

export function IlluminatedPath({ className = '' }: IlluminatedPathProps) {
  const prefersReduced = usePrefersReducedMotion();

  return (
    <div
      aria-hidden="true"
      data-illuminated-path
      className={`pointer-events-none select-none overflow-visible ${className}`}
    >
      <svg viewBox="0 0 960 360" fill="none" className="h-full w-full" preserveAspectRatio="none">
        {/* Soft light bloom along the path */}
        <path
          d="M80 300 C 200 280, 320 300, 400 270 C 500 235, 620 230, 720 150 C 790 95, 840 110, 880 90"
          stroke="#C6A15B"
          strokeOpacity="0.1"
          strokeWidth="14"
        />

        {/* Main illuminated path */}
        <motion.path
          d="M80 300 C 200 280, 320 300, 400 270 C 500 235, 620 230, 720 150 C 790 95, 840 110, 880 90"
          stroke="#E5C47A"
          strokeOpacity="0.55"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeDasharray="4 8"
          initial={prefersReduced ? false : { pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, margin: '-10%' }}
          transition={{ duration: prefersReduced ? 0 : 2.4, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Faint parallel branch */}
        <path
          d="M240 250 C 320 240, 360 250, 400 270 M560 190 C 620 210, 680 200, 720 150"
          stroke="#4FD1C5"
          strokeOpacity="0.18"
          strokeWidth="0.8"
        />

        {/* Milestone nodes */}
        {MILESTONES.map((m, i) => (
          <motion.g key={`milestone-${i}`} style={{ transformOrigin: `${m.x}px ${m.y}px` }}>
            <circle cx={m.x} cy={m.y} r="11" fill="#C6A15B" fillOpacity="0.08" />
            <motion.circle
              cx={m.x}
              cy={m.y}
              r="4"
              fill={i === MILESTONES.length - 1 ? '#E5C47A' : '#C6A15B'}
              animate={
                prefersReduced
                  ? { opacity: 0.85 }
                  : { opacity: [0.5, 1, 0.5], scale: [1, 1.2, 1] }
              }
              transition={
                prefersReduced
                  ? { duration: 0 }
                  : { duration: 3.4, delay: i * 0.3, repeat: Infinity, ease: 'easeInOut' }
              }
            />
            <circle cx={m.x} cy={m.y} r="8" stroke="#E5C47A" strokeOpacity="0.22" strokeWidth="0.6" />
          </motion.g>
        ))}

        {/* Ascending light travelling the path */}
        {!prefersReduced && (
          <motion.circle
            r="3.5"
            fill="#F0D8A4"
            initial={{ cx: 80, cy: 300, opacity: 0 }}
            animate={{ cx: [80, 880], cy: [300, 90], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
      </svg>
    </div>
  );
}
