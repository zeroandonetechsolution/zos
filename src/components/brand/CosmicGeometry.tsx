'use client';

import { motion, useScroll, useTransform } from 'motion/react';
import { usePrefersReducedMotion } from '@/components/motion/usePrefersReducedMotion';
import { EASE_INSTITUTIONAL } from '@/components/motion/CinematicReveal';
import { useRef } from 'react';

export type GeometryVariant = 'star-map' | 'orbital' | 'architecture';

interface CosmicGeometryProps {
  className?: string;
  variant?: GeometryVariant;
}

function buildSpiralPath(
  cx: number,
  cy: number,
  startRadius: number,
  growth: number,
  turns: number,
  steps = 150,
) {
  let d = '';
  for (let i = 0; i <= steps; i += 1) {
    const progress = i / steps;
    const theta = progress * Math.PI * 2 * turns;
    const radius = startRadius + growth * theta;
    const x = cx + Math.cos(theta) * radius;
    const y = cy + Math.sin(theta) * radius;
    d += `${i === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)} `;
  }
  return d.trim();
}

const GOLDEN_SPIRAL = buildSpiralPath(400, 400, 10, 13.5, 4.6);

export function CosmicGeometry({ className = '', variant = 'star-map' }: CosmicGeometryProps) {
  const prefersReduced = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [22, -22]);
  const showStarMap = variant === 'star-map';
  const showArchitecture = variant === 'architecture' || variant === 'star-map';

  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      data-cosmic-geometry={variant}
      style={prefersReduced ? undefined : { y }}
      className={`pointer-events-none select-none overflow-visible ${className}`}
    >
      <svg viewBox="0 0 800 800" fill="none" className="h-full w-full">
        {/* Slow outer celestial dial */}
        <motion.g
          animate={prefersReduced ? undefined : { rotate: 360 }}
          transition={{ duration: 260, repeat: Infinity, ease: 'linear' }}
          style={{ transformOrigin: '400px 400px' }}
        >
          <circle cx="400" cy="400" r="366" stroke="#C6A15B" strokeOpacity="0.32" strokeWidth="0.9" strokeDasharray="3 12" />
          <circle cx="400" cy="400" r="330" stroke="#C6A15B" strokeOpacity="0.2" strokeWidth="0.7" />
          <ellipse cx="400" cy="400" rx="366" ry="128" stroke="#00A6A6" strokeOpacity="0.18" strokeWidth="0.7" />
          <ellipse cx="400" cy="400" rx="366" ry="226" stroke="#C6A15B" strokeOpacity="0.12" strokeWidth="0.6" />
          <line x1="34" y1="400" x2="766" y2="400" stroke="#C6A15B" strokeOpacity="0.1" strokeWidth="0.6" />
          <line x1="400" y1="34" x2="400" y2="766" stroke="#C6A15B" strokeOpacity="0.1" strokeWidth="0.6" />
          <circle cx="400" cy="34" r="3" fill="#E5C47A" fillOpacity="0.8" />
          <circle cx="766" cy="400" r="2.5" fill="#00A6A6" fillOpacity="0.7" />
          <circle cx="34" cy="400" r="2" fill="#C6A15B" fillOpacity="0.55" />
        </motion.g>

        {/* Counter-rotating precision geometry */}
        <motion.g
          animate={prefersReduced ? undefined : { rotate: -360 }}
          transition={{ duration: 190, repeat: Infinity, ease: 'linear' }}
          style={{ transformOrigin: '400px 400px' }}
        >
          <circle cx="400" cy="400" r="252" stroke="#00A6A6" strokeOpacity="0.22" strokeWidth="0.8" strokeDasharray="2 8" />
          <ellipse cx="400" cy="400" rx="252" ry="86" stroke="#C6A15B" strokeOpacity="0.16" strokeWidth="0.6" />
          <ellipse cx="400" cy="400" rx="86" ry="252" stroke="#C6A15B" strokeOpacity="0.12" strokeWidth="0.6" />
          <circle cx="652" cy="400" r="3" fill="#E5C47A" fillOpacity="0.65" />
          <circle cx="400" cy="148" r="2.5" fill="#00A6A6" fillOpacity="0.55" />
        </motion.g>

        {/* Symmetrical celestial lattice and golden-ratio divisions */}
        {showStarMap && (
          <g stroke="#C6A15B" strokeOpacity="0.16" strokeWidth="0.7">
            <rect x="196" y="196" width="408" height="408" transform="rotate(45 400 400)" />
            <rect x="264" y="264" width="272" height="272" transform="rotate(45 400 400)" />
            <circle cx="400" cy="400" r="204" strokeDasharray="2 7" />
            {Array.from({ length: 12 }, (_, index) => {
              const angle = (index * Math.PI) / 6;
              const inner = 188;
              const outer = 220;
              return (
                <line
                  key={`meridian-${index}`}
                  x1={400 + Math.cos(angle) * inner}
                  y1={400 + Math.sin(angle) * inner}
                  x2={400 + Math.cos(angle) * outer}
                  y2={400 + Math.sin(angle) * outer}
                />
              );
            })}
            <path d="M128 400 A272 272 0 0 1 672 400" strokeDasharray="4 10" />
            <path d="M672 400 A272 272 0 0 1 128 400" strokeDasharray="4 10" />
          </g>
        )}

        {/* Golden ratio spiral */}
        <motion.path
          d={GOLDEN_SPIRAL}
          stroke="#E5C47A"
          strokeOpacity="0.24"
          strokeWidth="0.85"
          strokeLinecap="round"
          initial={prefersReduced ? false : { pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, margin: '-15%' }}
          transition={{ duration: prefersReduced ? 0 : 3.2, ease: EASE_INSTITUTIONAL }}
        />

        {/* Abstract celestial architecture: faceted spire intersecting the orbital field */}
        {showArchitecture && (
          <g>
            <motion.path
              d="M400 156 L618 624 L182 624 Z"
              stroke="#C6A15B"
              strokeOpacity="0.32"
              strokeWidth="0.9"
              initial={prefersReduced ? false : { pathLength: 0, opacity: 0 }}
              whileInView={{ pathLength: 1, opacity: 1 }}
              viewport={{ once: true, margin: '-15%' }}
              transition={{ duration: prefersReduced ? 0 : 2.8, delay: 0.35, ease: EASE_INSTITUTIONAL }}
            />
            <path d="M400 156 L400 624" stroke="#C6A15B" strokeOpacity="0.1" strokeWidth="0.6" strokeDasharray="4 10" />
            <path d="M400 284 L544 624 M400 284 L256 624" stroke="#C6A15B" strokeOpacity="0.1" strokeWidth="0.6" strokeDasharray="4 10" />
            <path d="M292 470 H508 M320 388 H480" stroke="#C6A15B" strokeOpacity="0.09" strokeWidth="0.55" />
            <ellipse cx="400" cy="470" rx="250" ry="62" stroke="#00A6A6" strokeOpacity="0.14" strokeWidth="0.7" strokeDasharray="3 9" />
            <circle cx="400" cy="470" r="62" stroke="#00A6A6" strokeOpacity="0.16" strokeWidth="0.7" />
            <motion.path
              d="M400 414 L456 470 L400 526 L344 470 Z"
              stroke="#E5C47A"
              strokeOpacity="0.34"
              strokeWidth="0.85"
              fill="rgba(229,196,122,0.02)"
              initial={prefersReduced ? false : { pathLength: 0, opacity: 0 }}
              whileInView={{ pathLength: 1, opacity: 1 }}
              viewport={{ once: true, margin: '-15%' }}
              transition={{ duration: prefersReduced ? 0 : 3.1, delay: 0.55, ease: EASE_INSTITUTIONAL }}
            />
            <path d="M400 440 L428 470 L400 500 L372 470 Z" stroke="#C6A15B" strokeOpacity="0.18" strokeWidth="0.6" />
            <motion.path
              d="M400 450 L405 465 L420 470 L405 475 L400 490 L395 475 L380 470 L395 465 Z"
              fill="#E5C47A"
              fillOpacity="0.42"
              animate={prefersReduced ? undefined : { opacity: [0.28, 0.62, 0.28], scale: [0.92, 1.08, 0.92] }}
              transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '400px 470px' }}
            />
            <path d="M310 624 H490" stroke="#C6A15B" strokeOpacity="0.22" strokeWidth="0.8" />
            <circle cx="400" cy="156" r="3.2" fill="#E5C47A" fillOpacity="0.7" />
            <circle cx="182" cy="624" r="2.2" fill="#00A6A6" fillOpacity="0.5" />
            <circle cx="618" cy="624" r="2.2" fill="#C6A15B" fillOpacity="0.5" />
          </g>
        )}

        {/* Orbital nodes and constellation marks */}
        {showStarMap && (
          <g>
            <path d="M140 246 L214 198 L302 226 L346 174" stroke="#00A6A6" strokeOpacity="0.2" strokeWidth="0.6" />
            <path d="M512 622 L584 574 L664 596" stroke="#C6A15B" strokeOpacity="0.18" strokeWidth="0.6" />
            {[
              [140, 246, 2.6, '#E5C47A'],
              [214, 198, 2, '#00A6A6'],
              [302, 226, 2.2, '#C6A15B'],
              [346, 174, 1.7, '#E5C47A'],
              [512, 622, 2.1, '#00A6A6'],
              [584, 574, 2.6, '#C6A15B'],
              [664, 596, 1.8, '#E5C47A'],
            ].map(([cx, cy, r, fill]) => (
              <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={String(fill)} fillOpacity="0.65" />
            ))}
          </g>
        )}

        {/* Faint gravitational lens arcs */}
        <g stroke="#0876A8" strokeOpacity="0.16" strokeWidth="0.8">
          <path d="M76 502 C 138 596, 246 646, 352 638" strokeDasharray="6 12" />
          <path d="M708 274 C 654 184, 552 142, 454 150" strokeDasharray="6 12" />
        </g>

        {/* Unusual four-point star arrangements */}
        {showStarMap && (
          <g fill="#E5C47A">
            {[
              [248, 584, 8, 0.36],
              [654, 210, 6, 0.3],
              [170, 336, 5, 0.26],
            ].map(([x, y, size, opacity]) => (
              <path
                key={`four-point-${x}-${y}`}
                d={`M${x} ${y - size} L${x + size * 0.24} ${y - size * 0.24} L${x + size} ${y} L${x + size * 0.24} ${y + size * 0.24} L${x} ${y + size} L${x - size * 0.24} ${y + size * 0.24} L${x - size} ${y} L${x - size * 0.24} ${y - size * 0.24} Z`}
                fillOpacity={opacity}
              />
            ))}
          </g>
        )}
      </svg>
    </motion.div>
  );
}
