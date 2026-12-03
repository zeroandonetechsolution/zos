'use client';

import { motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/components/motion/usePrefersReducedMotion';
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
  const prefersReduced = usePrefersReducedMotion();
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
            <stop offset="0%" stopColor="#E5C47A" stopOpacity="0.35" />
            <stop offset="45%" stopColor="#00A6A6" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#050708" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={goldGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C6A15B" stopOpacity="0" />
            <stop offset="35%" stopColor="#C6A15B" stopOpacity="0.7" />
            <stop offset="50%" stopColor="#F0D48A" stopOpacity="1" />
            <stop offset="65%" stopColor="#C6A15B" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#C6A15B" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={tealGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0876A8" stopOpacity="0" />
            <stop offset="50%" stopColor="#00C2C2" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#0876A8" stopOpacity="0" />
          </linearGradient>
          <filter id={`${uid}-blur`} x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>

        {/* Crossover illumination */}
        <motion.ellipse
          cx="160"
          cy="60"
          rx="120"
          ry="48"
          fill={`url(#${glowId})`}
          animate={prefersReduced ? undefined : { opacity: [0.65, 1, 0.65], scale: [0.98, 1.03, 0.98] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '160px 60px' }}
        />

        {/* Base track */}
        <path
          d={INFINITY_PATH}
          stroke="#C6A15B"
          strokeOpacity="0.28"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Travelling light trails */}
        {prefersReduced ? (
          <path
            d={INFINITY_PATH}
            stroke={`url(#${goldGradId})`}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        ) : (
          <>
            <motion.path
              d={INFINITY_PATH}
              stroke={`url(#${goldGradId})`}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray="90 466"
              animate={{ strokeDashoffset: [0, -556] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: 'linear' }}
              filter={`url(#${uid}-blur)`}
              opacity="0.55"
            />
            <motion.path
              d={INFINITY_PATH}
              stroke={`url(#${goldGradId})`}
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeDasharray="90 466"
              animate={{ strokeDashoffset: [0, -556] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: 'linear' }}
            />
            <motion.path
              d={INFINITY_PATH}
              stroke={`url(#${tealGradId})`}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="56 500"
              animate={{ strokeDashoffset: [-278, -834] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: 'linear' }}
            />
          </>
        )}

        {/* Crossover node */}
        {prefersReduced ? (
          <circle cx="160" cy="60" r="3" fill="#F0D48A" fillOpacity="0.9" />
        ) : (
          <motion.circle
            cx="160"
            cy="60"
            r="3.2"
            fill="#F0D48A"
            animate={{ opacity: [0.55, 1, 0.55], scale: [0.85, 1.25, 0.85] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '160px 60px' }}
          />
        )}
      </svg>
    </div>
  );
}
