'use client';

import { motion, useReducedMotion } from 'motion/react';
import { useId } from 'react';

interface InfinityLightTrailProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES = {
  sm: 'h-10 w-24',
  md: 'h-20 w-48',
  lg: 'h-36 w-80 sm:h-44 sm:w-96',
};

// Seamless figure-8 / infinity path in 320x120 viewBox
const INFINITY_PATH =
  'M 56 60 C 56 16, 128 16, 160 60 C 192 104, 264 104, 264 60 C 264 16, 192 16, 160 60 C 128 104, 56 104, 56 60 Z';

export function InfinityLightTrail({
  className = '',
  size = 'lg',
}: InfinityLightTrailProps) {
  const prefersReduced = useReducedMotion();
  const uid = useId().replace(/:/g, '');
  const goldGradId = `infGold-${uid}`;
  const tealGradId = `infTeal-${uid}`;
  const glowId = `infGlow-${uid}`;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none flex items-center justify-center ${SIZE_CLASSES[size]} ${className}`}
    >
      <svg viewBox="0 0 320 120" fill="none" className="h-full w-full overflow-visible">
        <defs>
          <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E5C47A" stopOpacity="0.24" />
            <stop offset="55%" stopColor="#0876A8" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#050708" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={goldGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C6A15B" stopOpacity="0.15" />
            <stop offset="50%" stopColor="#E5C47A" stopOpacity="1" />
            <stop offset="100%" stopColor="#C6A15B" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id={tealGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0876A8" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#00A6A6" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#0876A8" stopOpacity="0.1" />
          </linearGradient>
        </defs>

        {/* Subtle crossover illumination */}
        <ellipse cx="160" cy="60" rx="120" ry="48" fill={`url(#${glowId})`} />

        {/* Base subtle track */}
        <path
          d={INFINITY_PATH}
          stroke="#C6A15B"
          strokeOpacity="0.22"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Travelling golden light trail */}
        {prefersReduced ? (
          <path
            d={INFINITY_PATH}
            stroke={`url(#${goldGradId})`}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        ) : (
          <>
            <motion.path
              d={INFINITY_PATH}
              stroke={`url(#${goldGradId})`}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeDasharray="76 480"
              animate={{ strokeDashoffset: [0, -556] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'linear' }}
            />
            <motion.path
              d={INFINITY_PATH}
              stroke={`url(#${tealGradId})`}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeDasharray="44 512"
              animate={{ strokeDashoffset: [-278, -834] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'linear' }}
            />
          </>
        )}

        {/* Crossover node */}
        <circle cx="160" cy="60" r="2.5" fill="#E5C47A" fillOpacity="0.8" />
      </svg>
    </div>
  );
}
