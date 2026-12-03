'use client';

import { motion } from 'motion/react';
import { useId } from 'react';
import { usePrefersReducedMotion } from '@/components/motion/usePrefersReducedMotion';

/**
 * Signal-wave connection visualization for Contact.
 *
 * Layered sine waves, expanding ripple rings and a small sender/receiver node
 * pair. Communication-inspired, abstract, reduced-motion safe.
 */

interface SignalWaveProps {
  className?: string;
}

function sinePath(amp: number, period: number, yMid: number, width = 720, steps = 120) {
  let d = `M 0 ${yMid}`;
  for (let i = 1; i <= steps; i += 1) {
    const x = (i / steps) * width;
    const y = yMid + Math.sin((x / period) * Math.PI * 2) * amp;
    d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}

export function SignalWave({ className = '' }: SignalWaveProps) {
  const prefersReduced = usePrefersReducedMotion();
  const uid = useId().replace(/:/g, '');
  const goldGrad = `sw-gold-${uid}`;
  const tealGrad = `sw-teal-${uid}`;

  return (
    <div
      aria-hidden="true"
      data-signal-wave
      className={`pointer-events-none select-none overflow-visible ${className}`}
    >
      <svg viewBox="0 0 720 320" fill="none" className="h-full w-full" preserveAspectRatio="none">
        <defs>
          <linearGradient id={goldGrad} x1="0" y1="0" x2="720" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C6A15B" stopOpacity="0" />
            <stop offset="50%" stopColor="#E5C47A" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#C6A15B" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={tealGrad} x1="0" y1="0" x2="720" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00A6A6" stopOpacity="0" />
            <stop offset="50%" stopColor="#4FD1C5" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#00A6A6" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Expanding ripple rings from a source point */}
        {!prefersReduced &&
          [0, 1, 2].map((i) => (
            <motion.circle
              key={`ripple-${i}`}
              cx="120"
              cy="160"
              fill="none"
              stroke="#4FD1C5"
              strokeOpacity="0.4"
              strokeWidth="0.8"
              initial={{ r: 6, opacity: 0.5 }}
              animate={{ r: 90, opacity: 0 }}
              transition={{ duration: 4.2, delay: i * 1.4, repeat: Infinity, ease: 'easeOut' }}
            />
          ))}

        {/* Layered sine waves */}
        <motion.path
          d={sinePath(26, 150, 160)}
          stroke={`url(#${goldGrad})`}
          strokeWidth="1.1"
          animate={prefersReduced ? undefined : { strokeDashoffset: [0, -240] }}
          strokeDasharray="8 10"
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        />
        <motion.path
          d={sinePath(16, 110, 160)}
          stroke={`url(#${tealGrad})`}
          strokeWidth="0.9"
          animate={prefersReduced ? undefined : { strokeDashoffset: [0, 200] }}
          strokeDasharray="5 12"
          transition={{ duration: 6.5, repeat: Infinity, ease: 'linear' }}
        />
        <path d={sinePath(34, 200, 160)} stroke="#C6A15B" strokeOpacity="0.12" strokeWidth="0.7" />

        {/* Sender / receiver nodes */}
        <circle cx="120" cy="160" r="5" fill="#E5C47A" fillOpacity="0.85" />
        <circle cx="120" cy="160" r="11" stroke="#E5C47A" strokeOpacity="0.3" strokeWidth="0.8" />
        <circle cx="600" cy="160" r="5" fill="#4FD1C5" fillOpacity="0.8" />
        <circle cx="600" cy="160" r="11" stroke="#4FD1C5" strokeOpacity="0.3" strokeWidth="0.8" />

        {/* Travelling signal packet */}
        {!prefersReduced && (
          <motion.circle
            r="3"
            fill="#E5C47A"
            initial={{ cx: 120, cy: 160, opacity: 0 }}
            animate={{ cx: [120, 600], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
      </svg>
    </div>
  );
}
