'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { usePrefersReducedMotion } from '@/components/motion/usePrefersReducedMotion';
import { EASE_INSTITUTIONAL } from '@/components/motion/CinematicReveal';
import { CosmicGeometry } from '@/components/brand/CosmicGeometry';
import type { ProductAtmosphere } from '@/lib/productAtmosphere';
import type { ReactNode } from 'react';

interface ProductHeroProps {
  atmosphere: ProductAtmosphere;
  backHref: string;
  backLabel: string;
  kicker: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  intro?: ReactNode;
  meta?: ReactNode;
  imageSrc?: string;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
  /** Extra hero children (e.g. badges). */
  children?: ReactNode;
}

/**
 * Product dossier hero.
 *
 * Mirrors the Leadership split-panel composition: framed product visual paired
 * with serif display typography, mono status metadata and restrained motion.
 * Supports per-product `heroVariant` so future products can alternate sides.
 */
export function ProductHero({
  atmosphere,
  backHref,
  backLabel,
  kicker,
  title,
  subtitle,
  intro,
  meta,
  imageSrc,
  imageAlt = '',
  imageWidth = 1200,
  imageHeight = 1200,
  children,
}: ProductHeroProps) {
  const prefersReduced = usePrefersReducedMotion();
  const textFirst = atmosphere.heroVariant !== 'split-reverse';

  const fade = (delay: number, y = 22) => ({
    initial: prefersReduced ? (false as const) : { opacity: 0, y },
    animate: { opacity: 1, y: 0 },
    transition: prefersReduced
      ? { duration: 0 }
      : { duration: 0.9, delay, ease: EASE_INSTITUTIONAL },
  });

  const media = imageSrc ? (
    <motion.div
      {...(prefersReduced
        ? {}
        : {
            initial: { opacity: 0, scale: 1.04 },
            animate: { opacity: 1, scale: 1 },
            transition: { duration: 1.1, ease: EASE_INSTITUTIONAL },
          })}
      className="group relative min-h-[320px] overflow-hidden rounded-lg border bg-navy lg:h-full lg:min-h-[520px]"
      style={{ borderColor: atmosphere.accentSoft }}
    >
      <img
        src={imageSrc}
        alt={imageAlt}
        width={imageWidth}
        height={imageHeight}
        loading="eager"
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `linear-gradient(to top, rgba(5,7,8,0.88), rgba(5,7,8,0.08) 50%, transparent), radial-gradient(ellipse at 30% 20%, ${atmosphere.glowColor}, transparent 60%)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/5"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 px-5 pb-5 sm:px-6">
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ivory/70">
          ZERO &amp; ONE
        </span>
        <span
          className="font-mono text-[10px] uppercase tracking-[0.22em]"
          style={{ color: atmosphere.accentColor }}
        >
          Product Dossier
        </span>
      </div>
    </motion.div>
  ) : null;

  return (
    <div className="relative mx-auto max-w-[1440px] px-4 sm:px-8">
      <CosmicGeometry variant={atmosphere.geometry} className={atmosphere.geometryPlacement} />

      <Link
        href={backHref}
        className="inline-flex items-center gap-2 rounded-sm font-mono text-xs uppercase tracking-[0.18em] transition-colors hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
        style={{ color: atmosphere.accentColor }}
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>{backLabel}</span>
      </Link>

      <div className="relative mt-8 grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
        <div
          className={`flex flex-col justify-center lg:col-span-7 ${
            textFirst ? '' : 'lg:order-2'
          }`}
        >
          <motion.div {...fade(0.05, 14)} className="flex flex-wrap items-center gap-3">
            {kicker}
          </motion.div>

          <motion.h1
            {...fade(0.14, 26)}
            className="mt-6 font-display text-5xl font-normal leading-[0.98] tracking-[-0.03em] text-ivory sm:text-6xl lg:text-[4.5rem]"
          >
            {title}
          </motion.h1>

          {subtitle && (
            <motion.div
              {...fade(0.24, 18)}
              className="mt-4 font-heading italic text-lg sm:text-xl"
              style={{ color: atmosphere.accentColor }}
            >
              {subtitle}
            </motion.div>
          )}

          <motion.div
            aria-hidden="true"
            {...fade(0.28, 10)}
            className="mt-7 h-px w-16 bg-gold/45"
          />

          {intro && (
            <motion.p
              {...fade(0.3, 18)}
              className="mt-6 max-w-2xl text-base leading-relaxed text-ivory/85 sm:text-lg"
            >
              {intro}
            </motion.p>
          )}

          {meta && (
            <motion.div {...fade(0.4, 14)} className="mt-5">
              {meta}
            </motion.div>
          )}
          {children}
        </div>

        {media && (
          <div className={`lg:col-span-5 ${textFirst ? '' : 'lg:order-1'}`}>{media}</div>
        )}
      </div>
    </div>
  );
}
