'use client';

import { motion, useReducedMotion } from 'motion/react';

export function GeometricAstrolabe({ className = '' }: { className?: string }) {
  const prefersReduced = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 800 800"
        fill="none"
        className="h-full w-full opacity-55"
      >
        <defs>
          <radialGradient id="astrolabeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#C6A15B" stopOpacity="0.22" />
            <stop offset="60%" stopColor="#00A6A6" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#050708" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="400" cy="400" r="360" fill="url(#astrolabeGlow)" />

        {/* Outer rotating orbital dial */}
        <motion.g
          animate={prefersReduced ? undefined : { rotate: 360 }}
          transition={{ duration: 140, repeat: Infinity, ease: 'linear' }}
          style={{ transformOrigin: '400px 400px' }}
        >
          <circle
            cx="400"
            cy="400"
            r="330"
            stroke="#C6A15B"
            strokeOpacity="0.28"
            strokeWidth="0.9"
            strokeDasharray="4 10"
          />
          <circle
            cx="400"
            cy="400"
            r="275"
            stroke="#C6A15B"
            strokeOpacity="0.22"
            strokeWidth="0.75"
          />
          <line
            x1="70"
            y1="400"
            x2="730"
            y2="400"
            stroke="#C6A15B"
            strokeOpacity="0.14"
            strokeWidth="0.75"
          />
          <line
            x1="400"
            y1="70"
            x2="400"
            y2="730"
            stroke="#C6A15B"
            strokeOpacity="0.14"
            strokeWidth="0.75"
          />
          <circle cx="400" cy="70" r="3.5" fill="#E5C47A" fillOpacity="0.7" />
          <circle cx="730" cy="400" r="2.5" fill="#00A6A6" fillOpacity="0.7" />
        </motion.g>

        {/* Counter-rotating inner precision geometry */}
        <motion.g
          animate={prefersReduced ? undefined : { rotate: -360 }}
          transition={{ duration: 95, repeat: Infinity, ease: 'linear' }}
          style={{ transformOrigin: '400px 400px' }}
        >
          <circle
            cx="400"
            cy="400"
            r="210"
            stroke="#00A6A6"
            strokeOpacity="0.25"
            strokeWidth="0.8"
            strokeDasharray="2 6"
          />
          <polygon
            points="400,190 582,505 218,505"
            stroke="#C6A15B"
            strokeOpacity="0.24"
            strokeWidth="0.9"
            fill="none"
          />
          <circle cx="400" cy="190" r="3" fill="#C6A15B" fillOpacity="0.75" />
          <circle cx="582" cy="505" r="3" fill="#C6A15B" fillOpacity="0.75" />
          <circle cx="218" cy="505" r="3" fill="#C6A15B" fillOpacity="0.75" />
        </motion.g>

        {/* Central contemplative lens ring */}
        <circle
          cx="400"
          cy="400"
          r="112"
          stroke="#E5C47A"
          strokeOpacity="0.28"
          strokeWidth="0.9"
        />
        <circle
          cx="400"
          cy="400"
          r="64"
          stroke="#00A6A6"
          strokeOpacity="0.22"
          strokeWidth="0.75"
        />
      </svg>
    </div>
  );
}
