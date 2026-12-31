'use client';

import { motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/components/motion/usePrefersReducedMotion';

// Deterministic positions & timings so SSR and client match with zero hydration mismatch
const PARTICLES = [
  { left: '6%', top: '18%', size: 2.5, duration: 7.2, delay: 0.2, drift: 26, tone: 'bg-champagne/55', glow: 'shadow-[0_0_10px_rgba(229,196,122,0.35)]' },
  { left: '12%', top: '72%', size: 2, duration: 9.4, delay: 1.1, drift: 20, tone: 'bg-gold/45', glow: '' },
  { left: '20%', top: '36%', size: 2.5, duration: 8.1, delay: 0.6, drift: 24, tone: 'bg-teal/50', glow: 'shadow-[0_0_10px_rgba(0,166,166,0.28)]' },
  { left: '28%', top: '78%', size: 2, duration: 10.3, delay: 1.8, drift: 18, tone: 'bg-champagne/45', glow: '' },
  { left: '36%', top: '14%', size: 2.5, duration: 8.6, delay: 0.4, drift: 28, tone: 'bg-gold/50', glow: 'shadow-[0_0_8px_rgba(198,161,91,0.28)]' },
  { left: '44%', top: '58%', size: 1.8, duration: 9.8, delay: 1.4, drift: 20, tone: 'bg-teal/45', glow: '' },
  { left: '52%', top: '26%', size: 3, duration: 11.2, delay: 0.9, drift: 30, tone: 'bg-champagne/55', glow: 'shadow-[0_0_12px_rgba(229,196,122,0.3)]' },
  { left: '60%', top: '82%', size: 2, duration: 8.4, delay: 2.1, drift: 22, tone: 'bg-gold/45', glow: '' },
  { left: '68%', top: '34%', size: 2.5, duration: 9.6, delay: 0.5, drift: 24, tone: 'bg-teal/55', glow: 'shadow-[0_0_10px_rgba(0,166,166,0.25)]' },
  { left: '76%', top: '66%', size: 2, duration: 10.6, delay: 1.6, drift: 20, tone: 'bg-champagne/50', glow: '' },
  { left: '84%', top: '22%', size: 2.2, duration: 8.8, delay: 0.8, drift: 26, tone: 'bg-gold/40', glow: '' },
  { left: '92%', top: '56%', size: 2.5, duration: 9.2, delay: 1.2, drift: 22, tone: 'bg-champagne/45', glow: 'shadow-[0_0_8px_rgba(229,196,122,0.22)]' },
  { left: '48%', top: '88%', size: 2, duration: 9.5, delay: 1.3, drift: 18, tone: 'bg-teal/40', glow: '' },
  { left: '16%', top: '50%', size: 1.6, duration: 7.8, delay: 2.4, drift: 16, tone: 'bg-gold/35', glow: '' },
  { left: '72%', top: '12%', size: 1.8, duration: 10.8, delay: 0.3, drift: 22, tone: 'bg-teal/40', glow: '' },
  { left: '90%', top: '80%', size: 1.8, duration: 8.9, delay: 1.9, drift: 18, tone: 'bg-gold/35', glow: '' },
];

export function AtmosphericParticles({ className = '' }: { className?: string }) {
  const prefersReduced = usePrefersReducedMotion();

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {PARTICLES.map((p, idx) =>
        prefersReduced ? (
          <span
            key={idx}
            style={{
              left: p.left,
              top: p.top,
              width: `${p.size * 2}px`,
              height: `${p.size * 2}px`,
              opacity: 0.2,
            }}
            className={`absolute rounded-full ${p.tone} ${idx > 9 ? 'hidden sm:block' : ''}`}
          />
        ) : (
          <motion.span
            key={idx}
            style={{
              left: p.left,
              top: p.top,
              width: `${p.size * 2}px`,
              height: `${p.size * 2}px`,
            }}
            animate={{
              y: [0, -p.drift, 0],
              x: [0, idx % 2 === 0 ? 6 : -6, 0],
              opacity: [0.15, 0.85, 0.15],
              scale: [1, 1.35, 1],
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className={`absolute rounded-full ${p.tone} ${p.glow} ${idx > 9 ? 'hidden sm:block' : ''} will-change-transform`}
          />
        ),
      )}
    </div>
  );
}
