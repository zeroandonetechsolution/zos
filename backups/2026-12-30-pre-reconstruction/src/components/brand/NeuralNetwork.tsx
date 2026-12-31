'use client';

import { motion } from 'motion/react';
import { useId } from 'react';
import { usePrefersReducedMotion } from '@/components/motion/usePrefersReducedMotion';

/**
 * Abstract neural-network / data-flow visualization for Technology.
 *
 * Connected nodes and flowing data packets over faint concentric orbits.
 * Original abstract geometry — no eyes, no occult or conspiracy symbolism.
 * Reduced-motion safe: renders a static lattice.
 */

// Deterministic node field (no randomness → stable SSR/CSR).
const NODES: Array<{ x: number; y: number; r: number; tone: 'gold' | 'teal' | 'blue' }> = [
  { x: 120, y: 90, r: 3.4, tone: 'gold' },
  { x: 240, y: 60, r: 2.6, tone: 'teal' },
  { x: 330, y: 120, r: 3.8, tone: 'gold' },
  { x: 430, y: 70, r: 2.4, tone: 'blue' },
  { x: 520, y: 140, r: 3.2, tone: 'teal' },
  { x: 600, y: 90, r: 2.6, tone: 'gold' },
  { x: 80, y: 200, r: 2.8, tone: 'blue' },
  { x: 200, y: 220, r: 3.4, tone: 'gold' },
  { x: 300, y: 190, r: 2.4, tone: 'teal' },
  { x: 420, y: 240, r: 3.6, tone: 'gold' },
  { x: 540, y: 210, r: 2.6, tone: 'blue' },
  { x: 150, y: 320, r: 3.0, tone: 'teal' },
  { x: 280, y: 300, r: 2.6, tone: 'gold' },
  { x: 400, y: 330, r: 3.4, tone: 'teal' },
  { x: 520, y: 300, r: 2.8, tone: 'gold' },
  { x: 640, y: 250, r: 2.4, tone: 'blue' },
];

// Edges reference node indices.
const EDGES: Array<[number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5],
  [0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 15],
  [6, 7], [7, 8], [8, 9], [9, 10], [10, 15],
  [6, 11], [7, 12], [8, 12], [9, 13], [10, 14], [15, 14],
  [11, 12], [12, 13], [13, 14], [7, 11], [9, 14],
];

const TONE_COLOR: Record<string, string> = {
  gold: '#E5C47A',
  teal: '#4FD1C5',
  blue: '#6FB1D6',
};

interface NeuralNetworkProps {
  className?: string;
}

export function NeuralNetwork({ className = '' }: NeuralNetworkProps) {
  const prefersReduced = usePrefersReducedMotion();
  const uid = useId().replace(/:/g, '');
  const goldGrad = `nn-gold-${uid}`;
  const tealGrad = `nn-teal-${uid}`;

  return (
    <div
      aria-hidden="true"
      data-neural-network
      className={`pointer-events-none select-none overflow-visible ${className}`}
    >
      <svg viewBox="0 0 720 420" fill="none" className="h-full w-full">
        <defs>
          <linearGradient id={goldGrad} x1="0" y1="0" x2="720" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C6A15B" stopOpacity="0" />
            <stop offset="50%" stopColor="#E5C47A" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#C6A15B" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={tealGrad} x1="0" y1="0" x2="720" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00A6A6" stopOpacity="0" />
            <stop offset="50%" stopColor="#4FD1C5" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#00A6A6" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Faint concentric technical orbits */}
        <g stroke="#C6A15B" strokeOpacity="0.1" strokeWidth="0.6">
          <circle cx="360" cy="210" r="120" />
          <circle cx="360" cy="210" r="210" />
          <circle cx="360" cy="210" r="300" strokeDasharray="2 8" />
        </g>

        {/* Edges */}
        <g stroke="#7FB0C9" strokeOpacity="0.16" strokeWidth="0.7">
          {EDGES.map(([a, b], i) => (
            <line
              key={`edge-${i}`}
              x1={NODES[a].x}
              y1={NODES[a].y}
              x2={NODES[b].x}
              y2={NODES[b].y}
            />
          ))}
        </g>

        {/* Data-flow packets along selected edges */}
        {!prefersReduced &&
          EDGES.slice(0, 12).map(([a, b], i) => {
            const from = NODES[a];
            const to = NODES[b];
            return (
              <motion.circle
                key={`packet-${i}`}
                r="2"
                fill={i % 2 === 0 ? '#E5C47A' : '#4FD1C5'}
                initial={{ cx: from.x, cy: from.y, opacity: 0 }}
                animate={{
                  cx: [from.x, to.x],
                  cy: [from.y, to.y],
                  opacity: [0, 0.9, 0.9, 0],
                }}
                transition={{
                  duration: 3.2 + (i % 4) * 0.6,
                  delay: i * 0.35,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            );
          })}

        {/* Animated data-flow paths */}
        <motion.path
          d="M40 360 C 200 300, 360 380, 520 320 C 620 282, 660 300, 700 270"
          stroke={`url(#${tealGrad})`}
          strokeWidth="1"
          strokeDasharray="6 12"
          animate={prefersReduced ? undefined : { strokeDashoffset: [0, -180] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
        />
        <motion.path
          d="M40 60 C 200 110, 380 30, 540 100 C 640 142, 680 110, 710 150"
          stroke={`url(#${goldGrad})`}
          strokeWidth="1"
          strokeDasharray="5 12"
          animate={prefersReduced ? undefined : { strokeDashoffset: [0, 180] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'linear' }}
        />

        {/* Nodes */}
        {NODES.map((n, i) => {
          const color = TONE_COLOR[n.tone];
          return (
            <motion.g key={`node-${i}`} style={{ transformOrigin: `${n.x}px ${n.y}px` }}>
              <circle cx={n.x} cy={n.y} r={n.r + 4} fill={color} fillOpacity="0.08" />
              <motion.circle
                cx={n.x}
                cy={n.y}
                r={n.r}
                fill={color}
                animate={
                  prefersReduced
                    ? { opacity: 0.85 }
                    : { opacity: [0.55, 1, 0.55], scale: [1, 1.18, 1] }
                }
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { duration: 3 + (i % 5) * 0.5, delay: i * 0.18, repeat: Infinity, ease: 'easeInOut' }
                }
              />
            </motion.g>
          );
        })}
      </svg>
    </div>
  );
}
