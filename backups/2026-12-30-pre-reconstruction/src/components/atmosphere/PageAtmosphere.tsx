'use client';

import { CinematicBackground, type CosmicIntensity, type CosmicTone } from '@/components/motion/CinematicBackground';
import { CosmicGeometry, type GeometryVariant } from '@/components/brand/CosmicGeometry';
import { HistoricalGeometry, type HistoricalGeometryVariant } from '@/components/brand/HistoricalGeometry';
import { getAtmosphere, type PageIdentity } from '@/components/atmosphere/atmospheres';

interface PageAtmosphereProps {
  /** Page identity key; pulls tone/intensity/geometry/composition from shared config. */
  identity?: PageIdentity;
  /** Override cosmic tone. */
  tone?: CosmicTone;
  /** Override intensity. */
  intensity?: CosmicIntensity;
  /** Override or disable geometry. Pass `null` to disable. */
  geometry?: GeometryVariant | null;
  /** Tailwind placement classes for the geometry layer. */
  geometryClassName?: string;
  /** Override grid backdrop. */
  grid?: boolean;
  /** Override historical geometry variant. Pass `null` to disable. */
  historicalGeometry?: HistoricalGeometryVariant | null;
  /** Additional className for the absolute fill layer. */
  className?: string;
}

const DEFAULT_GEOMETRY_CLASS =
  'pointer-events-none absolute -right-24 top-1/2 hidden h-[640px] w-[640px] -translate-y-1/2 opacity-[0.42] lg:block';

const DEFAULT_HISTORICAL_CLASS =
  'pointer-events-none absolute inset-0 opacity-[0.25] lg:block';

/**
 * Reusable per-page atmosphere layer.
 *
 * Renders the shared `CinematicBackground` (with per-page composition),
 * optional fine grid, a signature `CosmicGeometry` decoration, and a subtle
 * `HistoricalGeometry` layer — all driven by a page-identity config. Keep it
 * inside a `relative overflow-hidden` section. Purely decorative.
 */
export function PageAtmosphere({
  identity = 'universe',
  tone,
  intensity,
  geometry,
  geometryClassName,
  grid,
  historicalGeometry,
  className = '',
}: PageAtmosphereProps) {
  const config = getAtmosphere(identity);
  const resolvedTone = tone ?? config.tone;
  const resolvedIntensity = intensity ?? config.intensity;
  const resolvedComposition = config.composition;
  const resolvedGeometry = geometry === null ? undefined : geometry ?? config.geometry;
  const resolvedHistorical =
    historicalGeometry === null ? undefined : historicalGeometry ?? config.historicalGeometry;
  const showGrid = grid ?? config.grid ?? false;

  return (
    <>
      <CinematicBackground
        intensity={resolvedIntensity}
        tone={resolvedTone}
        composition={resolvedComposition}
        className={className}
      />

      {showGrid && !config.restrained && (
        <div
          aria-hidden="true"
          className="gold-grid-backdrop pointer-events-none absolute inset-0 opacity-[0.32]"
        />
      )}

      {resolvedGeometry && !config.restrained && (
        <CosmicGeometry
          variant={resolvedGeometry}
          className={geometryClassName ?? DEFAULT_GEOMETRY_CLASS}
        />
      )}

      {resolvedHistorical && !config.restrained && (
        <HistoricalGeometry variant={resolvedHistorical} className={DEFAULT_HISTORICAL_CLASS} />
      )}
    </>
  );
}
