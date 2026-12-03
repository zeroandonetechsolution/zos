import type { CosmicComposition, CosmicIntensity, CosmicTone } from '@/components/motion/CinematicBackground';
import type { GeometryVariant } from '@/components/brand/CosmicGeometry';
import type { HistoricalGeometryVariant } from '@/components/brand/HistoricalGeometry';

/**
 * Page identities for the ZERO & ONE cosmic design system.
 *
 * One brand, many atmospheres. Each public route family maps to a distinct
 * visual signature while sharing the same midnight foundation, antique-gold
 * accents, glass surfaces, typography and celestial-geometry vocabulary.
 *
 * Creative guardrail: no all-seeing eye, eye-in-pyramid, masonic compass-and-
 * square, Illuminati/occult/conspiracy imagery. Geometry stays abstract:
 * triangles, concentric orbits, symmetry, mathematical proportion, geometric
 * intersections, architectural silhouettes, gold celestial markings and
 * original star arrangements.
 */
export type PageIdentity =
  | 'universe' // Homepage
  | 'origin' // About
  | 'intelligence' // Technology
  | 'creations' // Products index
  | 'creation-detail' // Product detail
  | 'discovery' // Research
  | 'perspective' // Insights
  | 'chronicle' // Newsroom
  | 'possibilities' // Careers
  | 'connection' // Contact
  | 'impact' // Donate
  | 'legal'; // Legal documents

export type HeroVariant =
  | 'expansive' // immersive, asymmetric, large geometry
  | 'editorial' // historical editorial, golden proportions
  | 'technical' // neural / data-flow framing
  | 'showcase' // product showcase
  | 'orbital' // orbital / mathematical framing
  | 'magazine' // magazine editorial
  | 'timeline' // chronicle / timeline framing
  | 'pathway' // illuminated pathways
  | 'signal' // signal-wave connection
  | 'warm' // warm golden impact
  | 'document'; // restrained legal document

export interface AtmosphereConfig {
  identity: PageIdentity;
  /** Human-readable label (used in data attributes for QA). */
  label: string;
  /** Base cosmic tone for `CinematicBackground`. */
  tone: CosmicTone;
  /** Background intensity. */
  intensity: CosmicIntensity;
  /** Secondary accent tone for layered sections. */
  accentTone: CosmicTone;
  /** Signature celestial-geometry variant. */
  geometry?: GeometryVariant;
  /** Unique cosmic background composition for this page. */
  composition?: CosmicComposition;
  /** Abstract historical geometric influence variant for this page. */
  historicalGeometry?: HistoricalGeometryVariant;
  /** Preferred hero composition. */
  heroVariant: HeroVariant;
  /** Whether fine grid backdrop is appropriate. */
  grid?: boolean;
  /** Whether a restrained atmosphere is preferred (legal / reading). */
  restrained?: boolean;
}

export const ATMOSPHERES: Record<PageIdentity, AtmosphereConfig> = {
  universe: {
    identity: 'universe',
    label: 'The Universe',
    tone: 'cosmic',
    intensity: 'hero',
    accentTone: 'violet',
    geometry: 'star-map',
    composition: 'expansive',
    historicalGeometry: 'constellation',
    heroVariant: 'expansive',
    grid: true,
  },
  origin: {
    identity: 'origin',
    label: 'The Origin',
    tone: 'gold',
    intensity: 'medium',
    accentTone: 'cosmic',
    geometry: 'architecture',
    composition: 'archive',
    historicalGeometry: 'monolith',
    heroVariant: 'editorial',
    grid: true,
  },
  intelligence: {
    identity: 'intelligence',
    label: 'The Intelligence',
    tone: 'teal',
    intensity: 'medium',
    accentTone: 'violet',
    geometry: 'orbital',
    composition: 'energy',
    historicalGeometry: 'orbital-compass',
    heroVariant: 'technical',
  },
  creations: {
    identity: 'creations',
    label: 'The Creations',
    tone: 'gold',
    intensity: 'medium',
    accentTone: 'teal',
    geometry: 'architecture',
    composition: 'planetary',
    historicalGeometry: 'triad',
    heroVariant: 'showcase',
    grid: true,
  },
  'creation-detail': {
    identity: 'creation-detail',
    label: 'The Creation',
    tone: 'gold',
    intensity: 'medium',
    accentTone: 'violet',
    geometry: 'orbital',
    composition: 'planetary',
    historicalGeometry: 'triad',
    heroVariant: 'showcase',
    grid: true,
  },
  discovery: {
    identity: 'discovery',
    label: 'The Discovery',
    tone: 'violet',
    intensity: 'medium',
    accentTone: 'teal',
    geometry: 'star-map',
    composition: 'observatory',
    historicalGeometry: 'golden-ratio',
    heroVariant: 'orbital',
  },
  perspective: {
    identity: 'perspective',
    label: 'The Perspective',
    tone: 'cosmic',
    intensity: 'medium',
    accentTone: 'gold',
    geometry: 'star-map',
    composition: 'nebula',
    historicalGeometry: 'constellation',
    heroVariant: 'magazine',
  },
  chronicle: {
    identity: 'chronicle',
    label: 'The Chronicle',
    tone: 'teal',
    intensity: 'medium',
    accentTone: 'gold',
    geometry: 'architecture',
    composition: 'transmission',
    historicalGeometry: 'orbital-compass',
    heroVariant: 'timeline',
  },
  possibilities: {
    identity: 'possibilities',
    label: 'The Possibilities',
    tone: 'gold',
    intensity: 'medium',
    accentTone: 'teal',
    geometry: 'orbital',
    composition: 'horizon',
    historicalGeometry: 'monolith',
    heroVariant: 'pathway',
    grid: true,
  },
  connection: {
    identity: 'connection',
    label: 'The Connection',
    tone: 'teal',
    intensity: 'medium',
    accentTone: 'gold',
    geometry: 'orbital',
    composition: 'signal',
    historicalGeometry: 'triad',
    heroVariant: 'signal',
  },
  impact: {
    identity: 'impact',
    label: 'The Impact',
    tone: 'gold',
    intensity: 'medium',
    accentTone: 'cosmic',
    geometry: 'architecture',
    composition: 'golden',
    historicalGeometry: 'golden-ratio',
    heroVariant: 'warm',
    grid: true,
  },
  legal: {
    identity: 'legal',
    label: 'Legal',
    tone: 'cosmic',
    intensity: 'subtle',
    accentTone: 'cosmic',
    geometry: undefined,
    composition: 'document',
    historicalGeometry: undefined,
    heroVariant: 'document',
    restrained: true,
  },
};

export function getAtmosphere(identity: PageIdentity): AtmosphereConfig {
  return ATMOSPHERES[identity];
}
