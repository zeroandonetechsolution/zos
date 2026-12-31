import type { CosmicTone } from '@/components/motion/CinematicBackground';
import type { GeometryVariant } from '@/components/brand/CosmicGeometry';

/**
 * Per-product visual atmosphere for ZERO & ONE product pages.
 *
 * Deterministically derives a distinct cosmic signature from a product's slug
 * (no schema change, no randomness). Keeps one brand while ensuring no two
 * products share an identical hero/background. Creative guardrail preserved:
 * abstract triangles, concentric orbits, symmetry, proportion, gold celestial
 * markings — no eye / pyramid / occult / conspiracy imagery.
 */

export type ProductHeroVariant = 'split' | 'split-reverse' | 'showcase';

export interface ProductAtmosphere {
  tone: CosmicTone;
  accentTone: CosmicTone;
  geometry: GeometryVariant;
  /** Primary accent (antique gold family / teal / violet / blue). */
  accentColor: string;
  accentSoft: string;
  /** CSS gradient applied over the midnight base. */
  gradient: string;
  heroVariant: ProductHeroVariant;
  /** Subtle radial glow color. */
  glowColor: string;
  geometryPlacement: string;
}

const TONES: CosmicTone[] = ['gold', 'teal', 'violet', 'cosmic'];
const GEOMETRIES: GeometryVariant[] = ['orbital', 'star-map', 'architecture'];

const ACCENTS: Array<{ accentColor: string; accentSoft: string; glowColor: string }> = [
  { accentColor: '#E5C47A', accentSoft: 'rgba(229,196,122,0.14)', glowColor: 'rgba(198,161,91,0.18)' },
  { accentColor: '#4FD1C5', accentSoft: 'rgba(0,166,166,0.14)', glowColor: 'rgba(0,166,166,0.16)' },
  { accentColor: '#A68AD4', accentSoft: 'rgba(108,84,168,0.16)', glowColor: 'rgba(108,84,168,0.16)' },
  { accentColor: '#6FB1D6', accentSoft: 'rgba(8,118,168,0.14)', glowColor: 'rgba(8,118,168,0.16)' },
];

const PLACEMENTS = [
  'pointer-events-none absolute -right-24 top-1/2 hidden h-[560px] w-[560px] -translate-y-1/2 opacity-[0.4] lg:block',
  'pointer-events-none absolute -left-24 bottom-0 hidden h-[520px] w-[520px] opacity-[0.38] lg:block',
  'pointer-events-none absolute right-0 top-0 hidden h-[480px] w-[480px] opacity-[0.34] lg:block',
  'pointer-events-none absolute left-1/2 top-1/2 hidden h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2 opacity-[0.3] lg:block',
];

function hash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Distinct, hand-tuned signature for the featured in-development product direction.
const MIRACLE_LAMP: ProductAtmosphere = {
  tone: 'gold',
  accentTone: 'teal',
  geometry: 'orbital',
  accentColor: '#E5C47A',
  accentSoft: 'rgba(229,196,122,0.16)',
  glowColor: 'rgba(198,161,91,0.2)',
  gradient:
    'radial-gradient(ellipse at 78% 24%, rgba(198,161,91,0.16), transparent 52%), radial-gradient(ellipse at 12% 86%, rgba(0,166,166,0.12), transparent 56%)',
  heroVariant: 'showcase',
  geometryPlacement:
    'pointer-events-none absolute -right-20 top-1/2 hidden h-[600px] w-[600px] -translate-y-1/2 opacity-[0.45] lg:block',
};

export function getProductAtmosphere(slug?: string, category?: string | null): ProductAtmosphere {
  const key = `${slug ?? 'product'}::${category ?? ''}`.toLowerCase();

  if ((slug ?? '').toLowerCase() === 'miracle-lamp') {
    return MIRACLE_LAMP;
  }

  const h = hash(key);
  const tone = TONES[h % TONES.length];
  // Use unsigned shifts so hashes with the high bit set never index with a
  // negative offset and return undefined.
  const accent = ACCENTS[(h >>> 4) % ACCENTS.length];
  const geometry = GEOMETRIES[(h >>> 8) % GEOMETRIES.length];
  const heroVariants: ProductHeroVariant[] = ['split', 'split-reverse', 'showcase'];
  const heroVariant = heroVariants[(h >>> 12) % heroVariants.length];
  const accentTone = TONES[(h >>> 16) % TONES.length];
  const placement = PLACEMENTS[(h >>> 20) % PLACEMENTS.length];

  return {
    tone,
    accentTone,
    geometry,
    accentColor: accent.accentColor,
    accentSoft: accent.accentSoft,
    glowColor: accent.glowColor,
    gradient: `radial-gradient(ellipse at ${(h % 70) + 12}% ${((h >>> 7) % 60) + 12}%, ${accent.glowColor}, transparent 54%)`,
    heroVariant,
    geometryPlacement: placement,
  };
}
