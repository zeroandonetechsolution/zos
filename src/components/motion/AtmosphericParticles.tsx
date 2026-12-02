'use client';

import { motion, useReducedMotion } from 'motion/react';

// Deterministic positions & timings so SSR and client match with zero hydration mismatch
const PARTICLES = [
  { left: '8%', top: '22%', size: 2, duration: 7.5, delay: 0.2, tone: 'bg-champagne/45' },
  { left: '16%', top: '68%', size: 1.5, duration: 9.2, delay: 1.1, tone: 'bg-gold/35' },
  { left: '24%', top: '38%', size: 2, duration: 8.4, delay: 0.6, tone: 'bg-teal/40' },
  { left: '34%', top: '76%', size: 1.5, duration: 10.1, delay: 1.8, tone: 'bg-champagne/35' },
  { left: '43%', top: '18%', size: 2, duration: 8.8, delay: 0.4, tone: 'bg-gold/40' },
  { left: '54%', top: '62%', size: 1.5, duration: 9.6, delay: 1.4, tone: 'bg-teal/35' },
  { left: '63%', top: '28%', size: 2.5, duration: 11.0, delay: 0.9, tone: 'bg-champagne/40' },
  { left: '72%', top: '74%', size: 1.5, duration: 8.2, delay: 2.1, tone: 'bg-gold/35' },
  { left: '81%', top: '32%', size: 2, duration: 9.8, delay: 0.5, tone: 'bg-teal/45' },
  { left: '89%', top: '64%', size: 2, duration: 10.5, delay: 1.6, tone: 'bg-champagne/40' },
  { left: '94%', top: '20%', size: 1.5, duration: 8.9, delay: 0.8, tone: 'bg-gold/30' },
  { left: '48%', top: '84%', size: 2, duration: 9.4, delay: 1.2, tone: 'bg-champagne/35' },
];

export function AtmosphericParticles({ className = '' }: { className?: string }) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {PARTICLES.map((p, idx) => (
        <motion.span
          key={idx}
          style={{
            left: p.left,
            top: p.top,
            width: `${p.size * 2}px`,
            height: `${p.size * 2}px`,
          }}
          animate={{
            y: [0, -18, 0],
            opacity: [0.2, 0.75, 0.2],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className={`absolute rounded-full ${p.tone} will-change-transform`}
        />
      ))}
    </div>
  );
}
