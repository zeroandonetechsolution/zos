'use client';

import { motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/components/motion/usePrefersReducedMotion';
import { EASE_INSTITUTIONAL } from '@/components/motion/CinematicReveal';

/**
 * Abstract historical geometric influences.
 *
 * Original celestial architecture and mathematical compositions inspired by
 * layered triangular proportions, interlocking geometric constructions,
 * compass-inspired radial geometry, concentric circles, golden-ratio
 * divisions, golden spirals, architectural intersections, column silhouettes,
 * faceted spires, engraved measurement markings, nested diamonds and original
 * constellation arrangements.
 *
 * STRICT EXCLUSIONS (enforced by design, not by runtime check):
 * - No all-seeing eye or eye-in-triangle.
 * - No pyramid-eye.
 * - No compass-and-square emblem.
 * - No recognizable Masonic / Illuminati insignia.
 * - No eye or pupil of any kind.
 *
 * Every variant is abstract geometry only. Each page should use a different
 * variant so no two pages share an identical geometric arrangement.
 */

export type HistoricalGeometryVariant =
  | 'triad' // layered triangular proportions
  | 'orbital-compass' // compass-inspired radial geometry (abstract, no square)
  | 'monolith' // faceted spire + column silhouette
  | 'golden-ratio' // golden spiral + nested divisions
  | 'constellation'; // original star arrangements

interface HistoricalGeometryProps {
  variant?: HistoricalGeometryVariant;
  className?: string;
  /** Opacity of the geometry layer. */
  opacity?: number;
}

const GOLD = '#C6A15B';
const GOLD_SOFT = 'rgba(198,161,91,0.3)';
const TEAL = '#00A6A6';
const TEAL_SOFT = 'rgba(0,166,166,0.25)';
const CHAMPAGNE = '#E5C47A';

function rotatePoint(cx: number, cy: number, x: number, y: number, angle: number) {
  const s = Math.sin(angle);
  const c = Math.cos(angle);
  const nx = (x - cx) * c - (y - cy) * s + cx;
  const ny = (x - cx) * s + (y - cy) * c + cy;
  return [nx, ny];
}

/** Layered triangular proportions — three nested, offset triangles (no eye). */
function Triad() {
  return (
    <g stroke={GOLD} strokeOpacity="0.22" strokeWidth="0.7" fill="none">
      <path d="M400 110 L700 690 L100 690 Z" strokeDasharray="2 8" />
      <path d="M400 200 L620 620 L180 620 Z" strokeDasharray="3 10" />
      <path d="M400 290 L550 550 L250 550 Z" strokeOpacity="0.14" strokeWidth="0.6" />
      <path d="M400 380 L490 490 L310 490 Z" strokeOpacity="0.1" strokeWidth="0.5" />
      <circle cx="400" cy="400" r="2" fill={CHAMPAGNE} fillOpacity="0.7" />
    </g>
  );
}

/** Compass-inspired radial geometry — concentric circles + radial lines (no square). */
function OrbitalCompass({ prefersReduced }: { prefersReduced: boolean }) {
  return (
    <g>
      <motion.g
        animate={prefersReduced ? undefined : { rotate: 360 }}
        transition={{ duration: 220, repeat: Infinity, ease: 'linear' }}
        style={{ transformOrigin: '400px 400px' }}
      >
        <circle cx="400" cy="400" r="340" stroke={GOLD} strokeOpacity="0.2" strokeWidth="0.7" />
        <circle cx="400" cy="400" r="260" stroke={TEAL} strokeOpacity="0.16" strokeWidth="0.6" />
        <circle cx="400" cy="400" r="170" stroke={GOLD} strokeOpacity="0.14" strokeWidth="0.6" strokeDasharray="2 7" />
        <circle cx="400" cy="400" r="90" stroke={TEAL} strokeOpacity="0.12" strokeWidth="0.5" />
      </motion.g>

      {/* Radial measurement markings (engraved, abstract) */}
      {Array.from({ length: 16 }, (_, i) => {
        const angle = (i * Math.PI) / 8;
        const [x2, y2] = rotatePoint(400, 400, 400, 60, angle);
        const [x3, y3] = rotatePoint(400, 400, 400, 740, angle);
        return (
          <g key={`mark-group-${i}`}>
            <line
              x1={400}
              y1={60}
              x2={x2}
              y2={y2}
              stroke={GOLD}
              strokeOpacity="0.12"
              strokeWidth="0.6"
            />
            <line
              x1={x2}
              y1={y2}
              x2={x3}
              y2={y3}
              stroke={TEAL}
              strokeOpacity="0.08"
              strokeWidth="0.5"
            />
          </g>
        );
      })}
      <circle cx="400" cy="400" r="4" fill={CHAMPAGNE} fillOpacity="0.8" />
    </g>
  );
}

/** Monolith — faceted spire + column silhouette (abstract architecture). */
function Monolith({ prefersReduced }: { prefersReduced: boolean }) {
  return (
    <g>
      <motion.path
        d="M400 120 L600 640 L200 640 Z"
        stroke={GOLD}
        strokeOpacity="0.3"
        strokeWidth="0.9"
        fill="none"
        initial={prefersReduced ? false : { pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true, margin: '-10%' }}
        transition={{ duration: prefersReduced ? 0 : 2.6, ease: EASE_INSTITUTIONAL }}
      />
      <path d="M400 120 L400 640" stroke={TEAL} strokeOpacity="0.1" strokeWidth="0.6" strokeDasharray="4 10" />
      <path d="M400 260 L540 640 M400 260 L260 640" stroke={GOLD} strokeOpacity="0.1" strokeWidth="0.6" />
      {/* Column silhouette (abstract, two vertical fluted forms) */}
      <rect x="300" y="420" width="26" height="220" fill={GOLD_SOFT} />
      <rect x="474" y="420" width="26" height="220" fill={TEAL_SOFT} />
      <circle cx="400" cy="400" r="3" fill={CHAMPAGNE} fillOpacity="0.7" />
    </g>
  );
}

/** Golden-ratio — golden spiral + nested divisions (mathematical proportion). */
function GoldenRatio({ prefersReduced }: { prefersReduced: boolean }) {
  const cx = 400;
  const cy = 400;
  // Approximate golden spiral via arc segments
  return (
    <g>
      <motion.path
        d="M400 400 L400 246 L246 246 L246 340 L340 340 L340 300 L280 300 L280 320 L310 320 L310 308 L295 308 L295 314 L305 314"
        stroke={CHAMPAGNE}
        strokeOpacity="0.28"
        strokeWidth="0.8"
        fill="none"
        initial={prefersReduced ? false : { pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true, margin: '-10%' }}
        transition={{ duration: prefersReduced ? 0 : 3.2, ease: EASE_INSTITUTIONAL }}
      />
      {/* Nested golden-ratio divisions */}
      <rect x="190" y="190" width="420" height="420" fill="none" stroke={GOLD} strokeOpacity="0.12" strokeWidth="0.6" />
      <rect x="260" y="260" width="280" height="280" fill="none" stroke={TEAL} strokeOpacity="0.1" strokeWidth="0.5" />
      <rect x="320" y="320" width="160" height="160" fill="none" stroke={GOLD} strokeOpacity="0.1" strokeWidth="0.5" />
      <circle cx={cx} cy={cy} r="2.5" fill={CHAMPAGNE} fillOpacity="0.7" />
    </g>
  );
}

/** Constellation — original star arrangements (unusual four-point stars + nodes). */
function Constellation() {
  const stars = [
    [220, 180, 7, 0.4],
    [580, 220, 6, 0.34],
    [120, 340, 5, 0.28],
    [680, 380, 6, 0.32],
    [300, 520, 5, 0.3],
    [500, 580, 7, 0.38],
    [80, 140, 4, 0.24],
    [720, 100, 5, 0.26],
  ];
  const lines = [
    [220, 180, 580, 220],
    [120, 340, 300, 520],
    [300, 520, 500, 580],
    [580, 220, 680, 380],
    [80, 140, 220, 180],
  ];

  return (
    <g>
      {/* Constellation connections */}
      {lines.map(([x1, y1, x2, y2], i) => (
        <line
          key={`const-${i}`}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={GOLD}
          strokeOpacity="0.16"
          strokeWidth="0.7"
          strokeDasharray="2 6"
        />
      ))}
      {/* Original four-point star marks */}
      {stars.map(([x, y, size, opacity], i) => (
        <path
          key={`star-${i}`}
          d={`M${x} ${y - size} L${x + size * 0.24} ${y - size * 0.24} L${x + size} ${y} L${x + size * 0.24} ${y + size * 0.24} L${x} ${y + size} L${x - size * 0.24} ${y + size * 0.24} L${x - size} ${y} L${x - size * 0.24} ${y - size * 0.24} Z`}
          fill={CHAMPAGNE}
          fillOpacity={opacity}
        />
      ))}
      <circle cx={400} cy={400} r="3" fill={TEAL} fillOpacity="0.7" />
    </g>
  );
}

function renderVariant(variant: HistoricalGeometryVariant, prefersReduced: boolean) {
  switch (variant) {
    case 'triad':
      return <Triad />;
    case 'orbital-compass':
      return <OrbitalCompass prefersReduced={prefersReduced} />;
    case 'monolith':
      return <Monolith prefersReduced={prefersReduced} />;
    case 'golden-ratio':
      return <GoldenRatio prefersReduced={prefersReduced} />;
    case 'constellation':
      return <Constellation />;
  }
}

export function HistoricalGeometry({
  variant = 'triad',
  className = '',
  opacity = 0.35,
}: HistoricalGeometryProps) {
  const prefersReduced = usePrefersReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      data-historical-geometry={variant}
      style={{ opacity }}
      className={`pointer-events-none select-none overflow-visible ${className}`}
    >
      <svg viewBox="0 0 800 800" fill="none" className="h-full w-full">
        {renderVariant(variant, prefersReduced)}
      </svg>
    </motion.div>
  );
}
