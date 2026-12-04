'use client';

import { motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/components/motion/usePrefersReducedMotion';
import { useId, type CSSProperties } from 'react';

export type CosmicTone = 'cosmic' | 'gold' | 'teal' | 'violet';
export type CosmicIntensity = 'subtle' | 'medium' | 'hero';

/**
 * Unique cosmic environment compositions per page family.
 *
 * Each composition changes the arrangement of orbs, nebulae, geometry and
 * particle density so no two pages share an identical background — only the
 * shared midnight foundation, antique-gold accents and typography remain.
 * Additive over `tone`/`intensity`; existing calls without `composition`
 * keep their current behavior unchanged.
 */
export type CosmicComposition =
  | 'expansive' // Home — wide blue-violet galaxy
  | 'archive' // About — antique-gold monumental architecture
  | 'energy' // Technology — cyan/electric energy networks
  | 'planetary' // Products — orbital rings, dimensional light
  | 'observatory' // Research — scientific star maps, mathematical
  | 'nebula' // Insights — deep violet cosmic dust
  | 'transmission' // Newsroom — dynamic starfields, light trails
  | 'horizon' // Careers — teal/blue illuminated pathways
  | 'signal' // Contact — blue aurora, flowing signal light
  | 'golden' // Donate — warm champagne-gold sunrise
  | 'document'; // Legal — restrained, subtle archive

interface CosmicCompositionConfig {
  tone: CosmicTone;
  intensity: CosmicIntensity;
  /** Indices of ORBS to activate (undefined = default by intensity). */
  orbIndices?: number[];
  /** Indices of NEBULAE to activate (undefined = default by intensity). */
  nebulaIndices?: number[];
  /** Signature geometry variant for this environment. */
  geometryVariant?: 'star-map' | 'orbital' | 'architecture';
  /** Override geometry placement classes. */
  geometryPlacement?: string;
  /** Star density override. */
  starDensity?: 'low' | 'medium' | 'high';
}

const COMPOSITIONS: Record<CosmicComposition, CosmicCompositionConfig> = {
  expansive: {
    tone: 'cosmic',
    intensity: 'hero',
    orbIndices: [0, 1, 2, 3],
    nebulaIndices: [0, 1, 2],
    geometryVariant: 'star-map',
    geometryPlacement:
      'pointer-events-none absolute -right-32 top-1/4 hidden h-[720px] w-[720px] -translate-y-1/2 opacity-[0.45] lg:block',
    starDensity: 'high',
  },
  archive: {
    tone: 'gold',
    intensity: 'medium',
    orbIndices: [0, 3],
    nebulaIndices: [0, 2],
    geometryVariant: 'architecture',
    geometryPlacement:
      'pointer-events-none absolute -right-28 top-1/3 hidden h-[680px] w-[680px] -translate-y-1/3 opacity-[0.4] lg:block',
    starDensity: 'medium',
  },
  energy: {
    tone: 'teal',
    intensity: 'medium',
    orbIndices: [1, 2],
    nebulaIndices: [1, 2],
    geometryVariant: 'orbital',
    geometryPlacement:
      'pointer-events-none absolute right-0 top-1/4 hidden h-[560px] w-[560px] -translate-y-1/4 opacity-[0.42] lg:block',
    starDensity: 'medium',
  },
  planetary: {
    tone: 'gold',
    intensity: 'medium',
    orbIndices: [0, 2],
    nebulaIndices: [0, 1],
    geometryVariant: 'orbital',
    geometryPlacement:
      'pointer-events-none absolute left-1/2 bottom-0 hidden h-[600px] w-[600px] -translate-x-1/2 opacity-[0.38] lg:block',
    starDensity: 'medium',
  },
  observatory: {
    tone: 'violet',
    intensity: 'medium',
    orbIndices: [2, 3],
    nebulaIndices: [2],
    geometryVariant: 'star-map',
    geometryPlacement:
      'pointer-events-none absolute -left-28 -top-20 hidden h-[700px] w-[700px] opacity-[0.42] lg:block',
    starDensity: 'high',
  },
  nebula: {
    tone: 'cosmic',
    intensity: 'medium',
    orbIndices: [0],
    nebulaIndices: [0, 2],
    geometryVariant: 'star-map',
    geometryPlacement:
      'pointer-events-none absolute right-1/4 top-1/4 hidden h-[520px] w-[520px] -translate-x-1/4 opacity-[0.36] lg:block',
    starDensity: 'high',
  },
  transmission: {
    tone: 'teal',
    intensity: 'medium',
    orbIndices: [1, 3],
    nebulaIndices: [1],
    geometryVariant: 'architecture',
    geometryPlacement:
      'pointer-events-none absolute right-0 bottom-1/4 hidden h-[500px] w-[500px] opacity-[0.34] lg:block',
    starDensity: 'medium',
  },
  horizon: {
    tone: 'gold',
    intensity: 'medium',
    orbIndices: [0, 1],
    nebulaIndices: [0],
    geometryVariant: 'orbital',
    geometryPlacement:
      'pointer-events-none absolute left-0 top-1/3 hidden h-[540px] w-[540px] opacity-[0.4] lg:block',
    starDensity: 'medium',
  },
  signal: {
    tone: 'teal',
    intensity: 'medium',
    orbIndices: [1, 2],
    nebulaIndices: [1],
    geometryVariant: 'orbital',
    geometryPlacement:
      'pointer-events-none absolute right-1/3 top-1/3 hidden h-[480px] w-[480px] opacity-[0.36] lg:block',
    starDensity: 'low',
  },
  golden: {
    tone: 'gold',
    intensity: 'medium',
    orbIndices: [0],
    nebulaIndices: [0, 1],
    geometryVariant: 'architecture',
    geometryPlacement:
      'pointer-events-none absolute -right-24 top-1/4 hidden h-[640px] w-[640px] -translate-y-1/4 opacity-[0.44] lg:block',
    starDensity: 'medium',
  },
  document: {
    tone: 'cosmic',
    intensity: 'subtle',
    orbIndices: [3],
    nebulaIndices: [0],
    geometryVariant: undefined,
    starDensity: 'low',
  },
};

interface CinematicBackgroundProps {
  className?: string;
  intensity?: CosmicIntensity;
  tone?: CosmicTone;
  /** Unique cosmic environment composition for this page. */
  composition?: CosmicComposition;
}

interface TonePalette {
  nebulaA: string;
  nebulaB: string;
  nebulaC: string;
  orbGold: string;
  orbTeal: string;
  orbBlue: string;
  orbViolet: string;
  starWarm: string;
  starCool: string;
  shooting: string;
  wash: string;
}

const TONES: Record<CosmicTone, TonePalette> = {
  cosmic: {
    nebulaA: 'rgba(74, 58, 126, 0.24)',
    nebulaB: 'rgba(8, 118, 168, 0.2)',
    nebulaC: 'rgba(0, 166, 166, 0.14)',
    orbGold: 'rgba(198, 161, 91, 0.17)',
    orbTeal: 'rgba(0, 166, 166, 0.13)',
    orbBlue: 'rgba(8, 118, 168, 0.14)',
    orbViolet: 'rgba(96, 76, 154, 0.14)',
    starWarm: '#e8d3a2',
    starCool: '#a9d8e8',
    shooting: 'rgba(229, 196, 122, 0.9)',
    wash: 'rgba(12, 22, 40, 0.34)',
  },
  gold: {
    nebulaA: 'rgba(198, 161, 91, 0.2)',
    nebulaB: 'rgba(8, 118, 168, 0.12)',
    nebulaC: 'rgba(96, 76, 154, 0.1)',
    orbGold: 'rgba(229, 196, 122, 0.18)',
    orbTeal: 'rgba(0, 166, 166, 0.09)',
    orbBlue: 'rgba(8, 118, 168, 0.1)',
    orbViolet: 'rgba(96, 76, 154, 0.08)',
    starWarm: '#f0d8a4',
    starCool: '#b7d8de',
    shooting: 'rgba(240, 216, 164, 0.92)',
    wash: 'rgba(18, 16, 12, 0.32)',
  },
  teal: {
    nebulaA: 'rgba(0, 166, 166, 0.18)',
    nebulaB: 'rgba(8, 118, 168, 0.2)',
    nebulaC: 'rgba(198, 161, 91, 0.1)',
    orbGold: 'rgba(198, 161, 91, 0.13)',
    orbTeal: 'rgba(0, 166, 166, 0.17)',
    orbBlue: 'rgba(8, 118, 168, 0.16)',
    orbViolet: 'rgba(74, 58, 126, 0.09)',
    starWarm: '#e9d6aa',
    starCool: '#9fe0e0',
    shooting: 'rgba(169, 232, 232, 0.85)',
    wash: 'rgba(4, 20, 28, 0.34)',
  },
  violet: {
    nebulaA: 'rgba(88, 66, 146, 0.24)',
    nebulaB: 'rgba(8, 118, 168, 0.15)',
    nebulaC: 'rgba(0, 166, 166, 0.1)',
    orbGold: 'rgba(198, 161, 91, 0.13)',
    orbTeal: 'rgba(0, 166, 166, 0.09)',
    orbBlue: 'rgba(8, 118, 168, 0.12)',
    orbViolet: 'rgba(108, 84, 168, 0.18)',
    starWarm: '#e8d3a2',
    starCool: '#c5b8ea',
    shooting: 'rgba(218, 200, 240, 0.8)',
    wash: 'rgba(16, 12, 34, 0.4)',
  },
};

const ORBS = [
  { left: '-8%', top: '8%', size: 520, dx: 60, dy: 30, dur: 22, palette: 'orbGold' },
  { left: '62%', top: '-14%', size: 480, dx: -50, dy: 40, dur: 27, palette: 'orbTeal' },
  { left: '34%', top: '52%', size: 580, dx: 45, dy: -35, dur: 31, palette: 'orbBlue' },
  { left: '78%', top: '58%', size: 380, dx: -30, dy: -25, dur: 25, palette: 'orbViolet' },
] as const;

const NEBULAE = [
  { left: '-12%', top: '-16%', width: '68%', height: '66%', palette: 'nebulaA', dx: 5, dy: 3, dur: 44 },
  { left: '54%', top: '-6%', width: '62%', height: '60%', palette: 'nebulaB', dx: -4, dy: 4, dur: 52 },
  { left: '20%', top: '38%', width: '72%', height: '70%', palette: 'nebulaC', dx: 3, dy: -4, dur: 58 },
] as const;

/**
 * Bit-stable pseudo-random generator for decorative particle data.
 *
 * The previous implementation derived values from Math.sin(). Transcendental
 * functions are not bit-identical across JavaScript engines: the server (Node
 * on Vercel) and the browser can differ in the final floating-point digits.
 * Those values are serialized into inline style attributes, so a one-ULP
 * difference produces a React hydration mismatch on <span data-cosmic-star>.
 *
 * Integer-only state (Math.imul + bit shifts) and a power-of-two divisor give
 * bit-identical results in every engine. Values are rounded to a fixed number
 * of decimals so the serialized CSS strings are short and stable as well.
 */
function createSeededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function rounded(value: number, places = 2) {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}

// Fixed seed: the same decorative star arrangement on the server and client.
const starRandom = createSeededRandom(0x5eed2026);

const STARS = Array.from({ length: 86 }, (_, index) => {
  const size = rounded(0.7 + starRandom() * 1.7);
  const warm = index % 5 === 0 || index % 7 === 0;
  return {
    left: rounded(starRandom() * 100),
    top: rounded(starRandom() * 100),
    size,
    glow: rounded(size * 4),
    duration: rounded(5.5 + starRandom() * 9),
    delay: rounded(starRandom() * 9),
    min: rounded(0.12 + starRandom() * 0.2, 3),
    max: rounded(0.55 + starRandom() * 0.35, 3),
    tone: warm ? 'warm' : 'cool',
    hideMobile: index % 3 === 0,
  };
});

const DUST = Array.from({ length: 16 }, (_, index) => ({
  left: (index * 37 + 11) % 100,
  top: (index * 53 + 7) % 100,
  size: 1.4 + (index % 4) * 0.8,
  duration: rounded(11 + (index % 7) * 2.6),
  delay: rounded((index % 9) * 0.9),
  drift: 16 + (index % 5) * 10,
  tone: index % 4 === 0 ? 'warm' : index % 4 === 1 ? 'cool' : index % 4 === 2 ? 'teal' : 'violet',
  hideMobile: index > 7,
}));

export function CinematicBackground({
  className = '',
  intensity = 'medium',
  tone = 'cosmic',
  composition,
}: CinematicBackgroundProps) {
  const prefersReduced = usePrefersReducedMotion();
  const uid = useId().replace(/:/g, '');
  const goldLineId = `cosmic-gold-${uid}`;
  const tealLineId = `cosmic-teal-${uid}`;

  // Resolve composition-driven overrides (additive over tone/intensity).
  const comp = composition ? COMPOSITIONS[composition] : undefined;
  const resolvedTone = comp?.tone ?? tone;
  const resolvedIntensity = comp?.intensity ?? intensity;
  const palette = TONES[resolvedTone];
  const opacity =
    resolvedIntensity === 'hero' ? 1 : resolvedIntensity === 'medium' ? 0.9 : 0.8;
  const defaultOrbCount =
    resolvedIntensity === 'hero' ? 4 : resolvedIntensity === 'medium' ? 3 : 2;
  const orbIndices = comp?.orbIndices ?? Array.from({ length: defaultOrbCount }, (_, i) => i);
  const defaultNebulaCount = resolvedIntensity === 'hero' ? 3 : 2;
  const nebulaIndices =
    comp?.nebulaIndices ?? Array.from({ length: defaultNebulaCount }, (_, i) => i);
  const starDensity = comp?.starDensity ?? 'medium';
  const starCount =
    starDensity === 'high'
      ? 86
      : starDensity === 'low'
        ? 30
        : resolvedIntensity === 'hero'
          ? 86
          : resolvedIntensity === 'medium'
            ? 56
            : 38;
  const dustCount = resolvedIntensity === 'hero' ? 16 : resolvedIntensity === 'medium' ? 10 : 8;
  const showShootingStars = resolvedIntensity !== 'subtle';

  return (
    <div
      aria-hidden="true"
      data-cosmic-background={resolvedIntensity}
      data-cosmic-tone={resolvedTone}
      data-cosmic-composition={composition ?? 'default'}
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      style={{ opacity }}
    >
      {/* Deep-space base wash */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at 22% 12%, ${palette.wash}, transparent 58%), radial-gradient(ellipse at 82% 74%, rgba(4, 16, 28, 0.5), transparent 62%), linear-gradient(180deg, rgba(3, 8, 14, 0.42), rgba(3, 6, 10, 0.56))`,
        }}
      />

      {/* Nebula clouds */}
      {nebulaIndices.map((nebulaIndex, index) => {
        const nebula = NEBULAE[nebulaIndex];
        return (
          <motion.div
            key={`nebula-${nebulaIndex}`}
            data-cosmic-nebula
            className={`absolute rounded-full ${index > 0 ? 'hidden sm:block' : ''}`}
            style={{
              left: nebula.left,
              top: nebula.top,
              width: nebula.width,
              height: nebula.height,
              background: `radial-gradient(ellipse at center, ${palette[nebula.palette]} 0%, transparent 68%)`,
            }}
            animate={
              prefersReduced
                ? undefined
                : {
                    x: [0, nebula.dx + '%', 0],
                    y: [0, nebula.dy + '%', 0],
                    scale: [1, 1.08, 1],
                    opacity: [0.62, 0.92, 0.62],
                  }
            }
            transition={{ duration: nebula.dur, repeat: Infinity, ease: 'easeInOut' }}
          />
        );
      })}

      {/* Layered illumination orbs */}
      {orbIndices.map((orbIndex, index) => {
        const orb = ORBS[orbIndex];
        return (
          <motion.div
            key={`orb-${orbIndex}`}
            data-cosmic-orb
            className={`absolute rounded-full blur-2xl sm:blur-3xl ${index > 1 ? 'hidden sm:block' : ''}`}
            style={{
              left: orb.left,
              top: orb.top,
              width: orb.size,
              height: orb.size,
              background: `radial-gradient(circle, ${palette[orb.palette]} 0%, transparent 68%)`,
            }}
            animate={
              prefersReduced
                ? undefined
                : {
                    x: [0, orb.dx, 0],
                    y: [0, orb.dy, 0],
                    scale: [1, 1.07, 1],
                    opacity: [0.6, 1, 0.6],
                  }
            }
            transition={{ duration: orb.dur, repeat: Infinity, ease: 'easeInOut' }}
          />
        );
      })}

      {/* Distant star field, multiple depths */}
      {STARS.slice(0, starCount).map((star, index) => {
        const color = star.tone === 'warm' ? palette.starWarm : palette.starCool;
        const style = {
          left: `${star.left}%`,
          top: `${star.top}%`,
          width: `${star.size}px`,
          height: `${star.size}px`,
          backgroundColor: color,
          boxShadow: star.size > 1.5 ? `0 0 ${star.glow}px ${color}` : undefined,
          '--star-duration': `${star.duration}s`,
          '--star-delay': `${star.delay}s`,
          '--star-min': star.min,
          '--star-max': star.max,
        } as CSSProperties;
        return (
          <span
            key={`star-${index}`}
            data-cosmic-star
            className={`cosmic-star ${star.hideMobile ? 'hidden sm:block' : ''}`}
            style={style}
          />
        );
      })}

      {/* Distant galaxies */}
      <div
        data-cosmic-galaxy
        className="cosmic-galaxy absolute left-[72%] top-[19%] hidden h-24 w-52 sm:block"
        style={{
          background: `radial-gradient(ellipse at center, ${palette.orbGold}, rgba(8, 118, 168, 0.08) 40%, transparent 70%)`,
          transform: 'rotate(-24deg)',
        }}
      />
      <div
        data-cosmic-galaxy
        className="cosmic-galaxy absolute left-[8%] top-[68%] hidden h-16 w-36 md:block"
        style={{
          background: `radial-gradient(ellipse at center, ${palette.orbViolet}, transparent 72%)`,
          transform: 'rotate(18deg)',
          animationDuration: '120s',
        }}
      />

      {/* Orbital paths and gravitational lens arcs */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.28]" viewBox="0 0 1440 900" fill="none">
        <motion.g
          animate={prefersReduced ? undefined : { rotate: 360 }}
          transition={{ duration: 240, repeat: Infinity, ease: 'linear' }}
          style={{ transformOrigin: '720px 450px' }}
        >
          <ellipse cx="720" cy="450" rx="640" ry="214" stroke="#C6A15B" strokeOpacity="0.16" strokeWidth="0.8" strokeDasharray="3 14" />
          <ellipse cx="720" cy="450" rx="530" ry="164" stroke="#00A6A6" strokeOpacity="0.14" strokeWidth="0.7" />
          <ellipse cx="720" cy="450" rx="380" ry="112" stroke="#C6A15B" strokeOpacity="0.1" strokeWidth="0.6" strokeDasharray="2 12" />
          <circle cx="80" cy="450" r="2.6" fill="#E5C47A" fillOpacity="0.7" />
          <circle cx="1250" cy="450" r="2.2" fill="#00A6A6" fillOpacity="0.6" />
        </motion.g>
        <motion.path
          d="M-60 610 C 220 420, 460 430, 700 610 C 940 790, 1180 790, 1500 570"
          stroke={`url(#${goldLineId})`}
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeDasharray="10 20"
          animate={prefersReduced ? undefined : { strokeDashoffset: [0, -300] }}
          transition={{ duration: 34, repeat: Infinity, ease: 'linear' }}
        />
        <motion.path
          d="M-80 690 C 180 820, 450 820, 720 660 C 990 500, 1260 520, 1520 680"
          stroke={`url(#${tealLineId})`}
          strokeWidth="0.9"
          strokeLinecap="round"
          strokeDasharray="8 18"
          animate={prefersReduced ? undefined : { strokeDashoffset: [0, 260] }}
          transition={{ duration: 42, repeat: Infinity, ease: 'linear' }}
        />
        <path d="M96 552 C 152 636, 244 682, 342 674" stroke="#0876A8" strokeOpacity="0.26" strokeWidth="0.8" strokeDasharray="5 12" />
        <path d="M1344 348 C 1292 262, 1200 218, 1104 226" stroke="#C6A15B" strokeOpacity="0.18" strokeWidth="0.8" strokeDasharray="5 12" />
        <defs>
          <linearGradient id={goldLineId} x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="rgba(198,161,91,0)" />
            <stop offset="30%" stopColor="rgba(229,196,122,0.5)" />
            <stop offset="62%" stopColor="rgba(198,161,91,0.36)" />
            <stop offset="100%" stopColor="rgba(198,161,91,0)" />
          </linearGradient>
          <linearGradient id={tealLineId} x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="rgba(0,166,166,0)" />
            <stop offset="38%" stopColor="rgba(0,166,166,0.4)" />
            <stop offset="72%" stopColor="rgba(8,118,168,0.32)" />
            <stop offset="100%" stopColor="rgba(0,166,166,0)" />
          </linearGradient>
        </defs>
      </svg>

      {/* Occasional shooting stars */}
      {showShootingStars && (
        <>
          <span
            data-cosmic-shooting-star
            className="cosmic-shooting-star hidden sm:block"
            style={{
              left: '8%',
              top: '16%',
              background: `linear-gradient(90deg, transparent, ${palette.shooting})`,
              boxShadow: `0 0 8px ${palette.shooting}`,
              animationDelay: '3.5s',
              animationDuration: '19s',
            }}
          />
          <span
            data-cosmic-shooting-star
            className="cosmic-shooting-star hidden md:block"
            style={{
              left: '48%',
              top: '6%',
              background: `linear-gradient(90deg, transparent, ${palette.shooting})`,
              boxShadow: `0 0 6px ${palette.shooting}`,
              animationDelay: '12s',
              animationDuration: '26s',
            }}
          />
        </>
      )}

      {/* Golden celestial dust */}
      {DUST.slice(0, dustCount).map((particle, index) => {
        const color =
          particle.tone === 'warm'
            ? palette.starWarm
            : particle.tone === 'teal'
              ? '#00A6A6'
              : particle.tone === 'violet'
                ? '#a68ad4'
                : palette.starCool;
        return (
          <motion.span
            key={`dust-${index}`}
            data-cosmic-dust
            className={`absolute rounded-full ${particle.hideMobile ? 'hidden sm:block' : ''}`}
            style={{
              left: `${particle.left}%`,
              top: `${particle.top}%`,
              width: particle.size * 2,
              height: particle.size * 2,
              backgroundColor: color,
              boxShadow: `0 0 ${particle.size * 6}px ${color}`,
              opacity: prefersReduced ? 0.3 : undefined,
            }}
            animate={
              prefersReduced
                ? undefined
                : {
                    y: [0, -particle.drift, 0],
                    x: [0, index % 2 === 0 ? 10 : -10, 0],
                    opacity: [0.12, 0.72, 0.12],
                    scale: [1, 1.45, 1],
                  }
            }
            transition={
              prefersReduced
                ? { duration: 0 }
                : { duration: particle.duration, delay: particle.delay, repeat: Infinity, ease: 'easeInOut' }
            }
          />
        );
      })}

      {/* Bottom chiaroscuro */}
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(5,7,8,0.08),transparent_22%,transparent_74%,rgba(5,7,8,0.34))]" />
    </div>
  );
}
