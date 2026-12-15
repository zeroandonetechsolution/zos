import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PageAtmosphere } from '@/components/atmosphere/PageAtmosphere';
import { FadeReveal } from '@/components/motion/CinematicReveal';
import type { PageIdentity } from '@/components/atmosphere/atmospheres';
import type { GeometryVariant } from '@/components/brand/CosmicGeometry';
import type { CosmicIntensity } from '@/components/motion/CinematicBackground';

/**
 * Shared editorial layout primitives.
 *
 * The Leadership page established the visual language for ZERO & ONE:
 * split-panel compositions, framed media plates, serif display typography,
 * mono uppercase eyebrows, thin gold hairlines and quiet institutional meta
 * rows. These primitives carry that language across the remaining routes
 * without flattening each page into one identical template.
 */

export function EditorialBackLink({
  href,
  label,
  tone = 'gold',
}: {
  href: string;
  label: string;
  tone?: 'gold' | 'teal';
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2 rounded-sm font-mono text-xs uppercase tracking-[0.18em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne ${
        tone === 'teal' ? 'text-teal hover:text-champagne' : 'text-gold hover:text-champagne'
      }`}
    >
      <ArrowLeft className="h-3.5 w-3.5" />
      <span>{label}</span>
    </Link>
  );
}

export function EditorialLegendLink({
  href,
  children,
  tone = 'gold',
}: {
  href: string;
  children: ReactNode;
  tone?: 'gold' | 'teal';
}) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-2 rounded-sm font-mono text-[11px] uppercase tracking-[0.18em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne ${
        tone === 'teal' ? 'text-champagne hover:text-teal' : 'text-champagne hover:text-ivory'
      }`}
    >
      <span>{children}</span>
      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
    </Link>
  );
}

export function EditorialTitle({
  children,
  as: Tag = 'h1',
  className = '',
}: {
  children: ReactNode;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
}) {
  return (
    <Tag
      className={`font-display font-normal leading-[1.04] tracking-[-0.025em] text-ivory ${className}`}
    >
      {children}
    </Tag>
  );
}

/**
 * Editorial section heading with optional index marker, kicker, deck and action.
 */
export function EditorialSectionHeader({
  index,
  kicker,
  title,
  description,
  action,
  className = '',
  titleClassName = 'mt-4 font-display text-3xl font-normal leading-[1.08] tracking-[-0.02em] text-ivory sm:text-4xl',
}: {
  index?: string;
  kicker?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
  titleClassName?: string;
}) {
  return (
    <div
      className={`flex flex-col gap-5 border-t border-gold/20 pt-6 sm:flex-row sm:items-end sm:justify-between ${className}`}
    >
      <div className="max-w-3xl">
        <div className="flex flex-wrap items-center gap-3">
          {index && (
            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-gold/75">
              {index}
            </span>
          )}
          {index && kicker && <span aria-hidden="true" className="h-px w-6 bg-gold/35" />}
          {kicker && (
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-gold">
              {kicker}
            </span>
          )}
        </div>
        <h2 className={titleClassName}>{title}</h2>
        {description && (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/**
 * Framed editorial media plate used across hero and feature compositions.
 * Mirrors the portrait plate on the Leadership page: thin gold frame, corner
 * meta labels and a quiet gradient veil.
 */
export function EditorialMediaPlate({
  src,
  alt,
  label,
  index,
  caption,
  className = '',
  aspectClassName = 'aspect-[16/11] lg:aspect-auto',
  imageClassName = 'object-cover',
  priority = false,
  children,
}: {
  src: string;
  alt: string;
  label?: string;
  index?: string;
  caption?: string;
  className?: string;
  aspectClassName?: string;
  imageClassName?: string;
  priority?: boolean;
  children?: ReactNode;
}) {
  return (
    <div
      className={`group relative overflow-hidden rounded-lg border border-gold/20 bg-navy ${aspectClassName} ${className}`}
    >
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className={`absolute inset-0 h-full w-full transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] ${imageClassName}`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-midnight/90 via-midnight/15 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/5"
      />
      {children}
      {(label || index || caption) && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 px-5 pb-5 sm:px-6">
          <div>
            {label && (
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ivory/75">
                {label}
              </span>
            )}
            {caption && (
              <span className="mt-1 block max-w-xs text-xs leading-relaxed text-ivory/55">
                {caption}
              </span>
            )}
          </div>
          {index && (
            <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.22em] text-gold/85">
              {index}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

interface EditorialHeroProps {
  identity: PageIdentity;
  kicker?: ReactNode;
  title: ReactNode;
  deck?: ReactNode;
  indexLabel?: string;
  meta?: ReactNode;
  actions?: ReactNode;
  media?: ReactNode;
  backLink?: { href: string; label: string };
  children?: ReactNode;
  className?: string;
  compact?: boolean;
  backdropImage?: string;
  backdropOpacity?: number;
  decor?: ReactNode;
  atmosphere?: {
    intensity?: CosmicIntensity;
    geometry?: GeometryVariant | null;
    grid?: boolean;
    geometryClassName?: string;
  };
}

/**
 * Hero shell for editorial route families.
 *
 * - Without `media`: an asymmetric masthead with editorial rule lines and the
 *   shared cosmic atmosphere. Used by index/journal routes.
 * - With `media`: a Leadership-style split panel pairing copy with a framed
 *   visual plate. Used by corporate, product, contact and donation routes.
 */
export function EditorialHero({
  identity,
  kicker,
  title,
  deck,
  indexLabel,
  meta,
  actions,
  media,
  backLink,
  children,
  className = '',
  compact = false,
  backdropImage,
  backdropOpacity = 0.24,
  decor,
  atmosphere,
}: EditorialHeroProps) {
  const hasMedia = Boolean(media);

  return (
    <section
      className={`relative overflow-hidden border-b border-gold/25 ${
        compact ? 'py-14 sm:py-16' : 'py-16 sm:py-20 lg:py-24'
      } ${className}`}
    >
      <PageAtmosphere
        identity={identity}
        intensity={atmosphere?.intensity ?? 'subtle'}
        geometry={atmosphere?.geometry}
        grid={atmosphere?.grid}
        geometryClassName={atmosphere?.geometryClassName}
      />

      {backdropImage && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <img
            src={backdropImage}
            alt=""
            className="h-full w-full object-cover"
            style={{ opacity: backdropOpacity }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-midnight/70 via-midnight/85 to-midnight" />
        </div>
      )}

      {decor}

      <div className="relative mx-auto max-w-[1440px] px-4 sm:px-8">
        {backLink && (
          <div className="mb-8">
            <EditorialBackLink href={backLink.href} label={backLink.label} />
          </div>
        )}

        <div
          className={
            hasMedia
              ? 'grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12'
              : 'max-w-4xl'
          }
        >
          <FadeReveal
            className={hasMedia ? 'flex flex-col justify-center lg:col-span-7' : ''}
          >
            <div className="flex flex-wrap items-center gap-4">
              {kicker && <div className="kicker-line">{kicker}</div>}
              {indexLabel && (
                <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-ivory/40">
                  {indexLabel}
                </span>
              )}
            </div>

            <h1 className="mt-6 font-display text-4xl font-normal leading-[1.02] tracking-[-0.025em] text-ivory sm:text-5xl lg:text-[3.75rem]">
              {title}
            </h1>

            {deck && (
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-ivory/80 sm:text-lg">
                {deck}
              </p>
            )}

            {meta && <div className="mt-6">{meta}</div>}

            {actions && (
              <div className="mt-8 flex flex-wrap items-center gap-3">{actions}</div>
            )}

            {!hasMedia && (
              <div aria-hidden="true" className="mt-10 flex items-center gap-3">
                <span className="h-px w-16 bg-gold/50" />
                <span className="h-1 w-1 rotate-45 border border-gold/60" />
                <span className="h-px flex-1 bg-gradient-to-r from-gold/25 to-transparent" />
              </div>
            )}
          </FadeReveal>

          {media && (
            <FadeReveal delay={0.12} className="lg:col-span-5">
              {media}
            </FadeReveal>
          )}
        </div>

        {children && <div className="mt-10 sm:mt-12">{children}</div>}
      </div>
    </section>
  );
}

/**
 * Editorial numbered card surface used for capabilities, pillars and lists.
 */
export function EditorialCard({
  index,
  eyebrow,
  title,
  children,
  footer,
  className = '',
  as: Tag = 'div',
}: {
  index?: string;
  eyebrow?: ReactNode;
  title?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  className?: string;
  as?: 'div' | 'article' | 'li';
}) {
  return (
    <Tag
      className={`glass-card relative flex h-full flex-col justify-between overflow-hidden rounded-lg p-7 sm:p-8 ${className}`}
    >
      <div>
        {(index || eyebrow) && (
          <div className="flex items-center justify-between gap-3">
            {eyebrow && (
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold">
                {eyebrow}
              </span>
            )}
            {index && (
              <span className="font-mono text-[10px] tracking-[0.2em] text-ivory/35">
                {index}
              </span>
            )}
          </div>
        )}
        {title && (
          <h3 className="mt-4 font-heading text-xl font-medium leading-snug tracking-[-0.01em] text-ivory">
            {title}
          </h3>
        )}
        {children && (
          <div className="mt-3 text-sm leading-relaxed text-muted">{children}</div>
        )}
      </div>
      {footer && (
        <div className="mt-6 border-t border-gold/15 pt-4">{footer}</div>
      )}
    </Tag>
  );
}
