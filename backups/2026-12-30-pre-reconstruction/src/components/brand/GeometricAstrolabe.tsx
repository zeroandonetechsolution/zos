'use client';

import { motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/components/motion/usePrefersReducedMotion';

export function GeometricAstrolabe({ className = '' }: { className?: string }) {
  const prefersReduced = usePrefersReducedMotion();

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 800 800"
        fill="none"
        className="h-full w-full opacity-70"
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
          transition={{ duration: 120, repeat: Infinity, ease: 'linear' }}
          style={{ transformOrigin: '400px 400px' }}
        >
          <circle cx="400" cy="400" r="330" stroke="#C6A15B" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="4 10" />
          <circle cx="400" cy="400" r="275" stroke="#C6A15B" strokeOpacity="0.28" strokeWidth="0.8" />
          <line x1="70" y1="400" x2="730" y2="400" stroke="#C6A15B" strokeOpacity="0.18" strokeWidth="0.75" />
          <line x1="400" y1="70" x2="400" y2="730" stroke="#C6A15B" strokeOpacity="0.18" strokeWidth="0.75" />
          <circle cx="400" cy="70" r="4" fill="#E5C47A" fillOpacity="0.85" />
          <circle cx="730" cy="400" r="3" fill="#00A6A6" fillOpacity="0.8" />
          <circle cx="70" cy="400" r="2.5" fill="#C6A15B" fillOpacity="0.65" />
        </motion.g>

        {/* Counter-rotating inner precision geometry */}
        <motion.g
          animate={prefersReduced ? undefined : { rotate: -360 }}
          transition={{ duration: 85, repeat: Infinity, ease: 'linear' }}
          style={{ transformOrigin: '400px 400px' }}
        >
          <circle cx="400" cy="400" r="210" stroke="#00A6A6" strokeOpacity="0.32" strokeWidth="0.9" strokeDasharray="2 6" />
          <polygon points="400,190 582,505 218,505" stroke="#C6A15B" strokeOpacity="0.32" strokeWidth="1" fill="none" />
          <circle cx="400" cy="190" r="3.5" fill="#E5C47A" fillOpacity="0.85" />
          <circle cx="582" cy="505" r="3.5" fill="#C6A15B" fillOpacity="0.85" />
          <circle cx="218" cy="505" r="3.5" fill="#C6A15B" fillOpacity="0.85" />
        </motion.g>

        {/* Symmetrical celestial lattice, kept as faint linework */}
        <g stroke="#C6A15B" strokeOpacity="0.16" strokeWidth="0.8">
          <rect x="228" y="228" width="344" height="344" transform="rotate(45 400 400)" />
          <rect x="312" y="312" width="176" height="176" transform="rotate(45 400 400)" />
          <circle cx="400" cy="400" r="228" strokeDasharray="2 8" />
          <path d="M172 400 A228 228 0 0 1 628 400" strokeDasharray="4 10" />
          <path d="M628 400 A228 228 0 0 1 172 400" strokeDasharray="4 10" />
          <path d="M400 172 L400 628 M172 400 L628 400" strokeOpacity="0.1" />
        </g>

        {/* Golden ratio spiral */}
        <motion.path
          d="M410 394 L419.3 399.4 L426.8 407.7 L431.7 418.2 L433.4 430.1 L431.7 442.3 L426.6 453.9 L418.3 464 L407.1 471.8 L393.4 476.6 L378 477.9 L361.3 475.3 L344.1 468.6 L327.2 457.7 L311.4 442.8 L297.5 424.2 L286.3 402.4 L278.6 378.1 L275 352.1 L276.1 325.3 L282.3 298.6 L293.7 273.1 L310.3 249.8 L332 229.8 L358.5 214.1 L389.3 203.6 L423.7 199.2 L460.8 201.6 L499.5 211.3 L538.6 228.7 L576.8 254 L612.7 287 L644.9 327.3 L671.9 374.3 L692.4 427 L705.2 484 L709.3 543.7 L704 604.4 L688.7 664.4"
          stroke="#E5C47A"
          strokeOpacity="0.22"
          strokeWidth="0.9"
          strokeLinecap="round"
        />

        {/* Central diamond intersection, framed by the orbital lens */}
        <path
          d="M400 358 L444 400 L400 442 L356 400 Z"
          stroke="#E5C47A"
          strokeOpacity="0.4"
          strokeWidth="0.9"
          fill="rgba(229,196,122,0.03)"
        />
        <circle cx="400" cy="400" r="24" stroke="#00A6A6" strokeOpacity="0.28" strokeWidth="0.7" />
        <motion.path
          d="M400 388 L403 397 L412 400 L403 403 L400 412 L397 403 L388 400 L397 397 Z"
          fill="#E5C47A"
          fillOpacity="0.52"
          animate={prefersReduced ? undefined : { opacity: [0.35, 0.72, 0.35], scale: [0.92, 1.06, 0.92] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '400px 400px' }}
        />

        {/* Central orbital aperture */}
        <motion.circle
          cx="400"
          cy="400"
          r="112"
          stroke="#E5C47A"
          strokeOpacity="0.35"
          strokeWidth="1"
          animate={prefersReduced ? undefined : { opacity: [0.5, 0.9, 0.5] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        />
        <circle cx="400" cy="400" r="64" stroke="#00A6A6" strokeOpacity="0.28" strokeWidth="0.8" />
        <motion.circle
          cx="400"
          cy="400"
          r="6"
          fill="none"
          stroke="#E5C47A"
          strokeOpacity="0.6"
          animate={prefersReduced ? undefined : { opacity: [0.4, 0.9, 0.4], scale: [0.9, 1.2, 0.9] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '400px 400px' }}
        />
      </svg>
    </div>
  );
}
