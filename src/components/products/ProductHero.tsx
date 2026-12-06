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
  /** Extra hero children (e.g. badges). */
  children?: ReactNode;
}

/**
 * Per-product hero composition. Layout varies by atmosphere.heroVariant
 * (`split` / `split-reverse` / `showcase`) so products are not identical, while
 * preserving all product content. Reduced-motion safe.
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
  children,
}: ProductHeroProps) {
  const prefersReduced = usePrefersReducedMotion();
  const variant = atmosphere.heroVariant;
  const textFirst = variant !== 'split-reverse';
  const showcase = variant === 'showcase';

  const fade = (delay: number, y = 22) =>
    prefersReduced
      ? { initial: false as const }
      : {
          initial: { opacity: 0, y },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.9, delay, ease: EASE_INSTITUTIONAL },
        };

  const media = imageSrc ? (
    <motion.div
      {...(prefersReduced ? {} : { initial: { opacity: 0, scale: 1.04 }, animate: { opacity: 1, scale: 1 }, transition: { duration: 1.1, ease: EASE_INSTITUTIONAL } })}
      className="relative overflow-hidden rounded-lg border bg-navy"
      style={{ borderColor: atmosphere.accentSoft }}
    >
      <img
        src={imageSrc}
        alt={imageAlt}
        className="aspect-[4/3] w-full object-cover"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: `radial-gradient(ellipse at 30% 20%, ${atmosphere.glowColor}, transparent 60%)` }}
      />
    </motion.div>
  ) : null;

  return (
    <div className="relative mx-auto max-w-[1440px] px-4 sm:px-8">
      <CosmicGeometry variant={atmosphere.geometry} className={atmosphere.geometryPlacement} />

      <Link
        href={backHref}
        className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider transition-colors hover:opacity-80"
        style={{ color: atmosphere.accentColor }}
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>{backLabel}</span>
      </Link>

      <div
        className={`relative mt-8 grid grid-cols-1 items-center gap-10 ${
          showcase ? 'lg:grid-cols-12' : 'lg:grid-cols-12'
        }`}
      >
        <div className={`${showcase ? 'lg:col-span-7' : 'lg:col-span-7'} ${textFirst ? '' : 'lg:order-2'}`}>
          <motion.div {...fade(0.05, 14)} className="flex flex-wrap items-center gap-3">
            {kicker}
          </motion.div>

          <motion.h1
            {...fade(0.14, 26)}
            className="mt-5 font-display text-5xl leading-[1.04] text-ivory sm:text-6xl"
          >
            {title}
          </motion.h1>

          {subtitle && (
            <motion.div {...fade(0.24, 18)} className="mt-2 font-heading italic text-xl" style={{ color: atmosphere.accentColor }}>
              {subtitle}
            </motion.div>
          )}

          {intro && (
            <motion.p {...fade(0.3, 18)} className="mt-6 max-w-3xl text-lg leading-relaxed text-ivory/85">
              {intro}
            </motion.p>
          )}

          {meta && <motion.div {...fade(0.4, 14)} className="mt-5">{meta}</motion.div>}
          {children}
        </div>

        {media && (
          <div className={`${showcase ? 'lg:col-span-5' : 'lg:col-span-5'} ${textFirst ? '' : 'lg:order-1'}`}>
            {media}
          </div>
        )}
      </div>
    </div>
  );
}
