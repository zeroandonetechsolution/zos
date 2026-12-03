'use client';

import { motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/components/motion/usePrefersReducedMotion';

/**
 * Chronicle timeline motif for Newsroom.
 *
 * An abstract publication timeline: a horizontal rule with ascending tick
 * marks, milestone nodes and a "now" marker. Decorative, not a data source.
 * Reduced-motion safe.
 */

interface ChronicleTimelineProps {
  className?: string;
}

const TICKS = Array.from({ length: 24 }, (_, i) => i);

export function ChronicleTimeline({ className = '' }: ChronicleTimelineProps) {
  const prefersReduced = usePrefersReducedMotion();

  return (
    <div aria-hidden="true" data-chronicle-timeline className={`pointer-events-none select-none overflow-visible ${className}`}>
      <svg viewBox="0 0 960 120" fill="none" className="h-full w-full" preserveAspectRatio="none">
        {/* Base rule */}
        <line x1="0" y1="78" x2="960" y2="78" stroke="#C6A15B" strokeOpacity="0.22" strokeWidth="0.8" />

        {/* Ascending ticks */}
        {TICKS.map((i) => {
          const x = (i / (TICKS.length - 1)) * 920 + 20;
          const major = i % 6 === 0;
          const h = major ? 22 : 10;
          return (
            <line
              key={`tick-${i}`}
              x1={x}
              y1={78}
              x2={x}
              y2={78 - h}
              stroke="#C6A15B"
              strokeOpacity={major ? 0.4 : 0.18}
              strokeWidth={major ? 0.9 : 0.6}
            />
          );
        })}

        {/* Milestone nodes */}
        {TICKS.filter((i) => i % 6 === 0).map((i, idx) => {
          const x = (i / (TICKS.length - 1)) * 920 + 20;
          return (
            <motion.circle
              key={`milestone-${i}`}
              cx={x}
              cy={78}
              r="3"
              fill="#E5C47A"
              animate={prefersReduced ? { opacity: 0.8 } : { opacity: [0.45, 0.9, 0.45] }}
              transition={prefersReduced ? { duration: 0 } : { duration: 3.4, delay: idx * 0.3, repeat: Infinity, ease: 'easeInOut' }}
            />
          );
        })}

        {/* "Now" marker */}
        <line x1="940" y1="50" x2="940" y2="92" stroke="#4FD1C5" strokeOpacity="0.5" strokeWidth="1" />
        <circle cx="940" cy="78" r="3.5" fill="#4FD1C5" fillOpacity="0.85" />

        {/* Travelling publication pulse */}
        {!prefersReduced && (
          <motion.circle
            cy={78}
            r="3"
            fill="#E5C47A"
            initial={{ cx: 20, opacity: 0 }}
            animate={{ cx: [20, 940], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          />
        )}
      </svg>
    </div>
  );
}
