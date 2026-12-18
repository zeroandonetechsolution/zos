'use client';

import { motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/components/motion/usePrefersReducedMotion';
import { EASE_INSTITUTIONAL } from '@/components/motion/CinematicReveal';

interface CinematicLogoRevealProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  /** Show the full reveal sequence; when false, renders settled logo with subtle ambient glow */
  reveal?: boolean;
  /** Add a slow celestial halo and restrained celestial-geometry frame behind the emblem */
  halo?: boolean;
}

const SIZES = {
  sm: { mark: 'h-10 w-auto', wrap: 'p-2', glow: '-inset-4', sweep: '-inset-3', halo: 'h-32 w-32' },
  md: { mark: 'h-14 w-auto sm:h-16', wrap: 'p-3', glow: '-inset-6', sweep: '-inset-4', halo: 'h-40 w-40' },
  lg: { mark: 'h-16 w-auto sm:h-20 lg:h-24', wrap: 'p-4', glow: '-inset-8', sweep: '-inset-6', halo: 'h-44 w-44 sm:h-52 sm:w-52' },
};

export function CinematicLogoReveal({
  className = '',
  size = 'md',
  reveal = true,
  halo = false,
}: CinematicLogoRevealProps) {
  const prefersReduced = usePrefersReducedMotion();
  const s = SIZES[size];
  const shouldReveal = reveal && !prefersReduced;

  return (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
      aria-label="ZERO & ONE official emblem"
      role="img"
    >
      {halo && (
        <motion.div
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 ${s.halo}`}
          animate={prefersReduced ? undefined : { rotate: 360 }}
          transition={{ duration: 150, repeat: Infinity, ease: 'linear' }}
        >
          <svg viewBox="0 0 200 200" fill="none" className="h-full w-full">
            <circle cx="100" cy="100" r="92" stroke="#C6A15B" strokeOpacity="0.28" strokeWidth="0.6" strokeDasharray="2 8" />
            <circle cx="100" cy="100" r="78" stroke="#00A6A6" strokeOpacity="0.18" strokeWidth="0.5" />
            <circle cx="100" cy="100" r="64" stroke="#C6A15B" strokeOpacity="0.16" strokeWidth="0.5" />
            <polygon points="100,22 162,138 38,138" stroke="#C6A15B" strokeOpacity="0.16" strokeWidth="0.6" />
            <path d="M100 78 L122 100 L100 122 L78 100 Z" stroke="#E5C47A" strokeOpacity="0.24" strokeWidth="0.6" />
            <circle cx="100" cy="100" r="16" stroke="#00A6A6" strokeOpacity="0.14" strokeWidth="0.5" />
            <path d="M100 30 L100 170 M30 100 L170 100" stroke="#C6A15B" strokeOpacity="0.1" strokeWidth="0.5" />
            <path d="M100 90 L103 97 L110 100 L103 103 L100 110 L97 103 L90 100 L97 97 Z" fill="#E5C47A" fillOpacity="0.4" />
            <circle cx="100" cy="8" r="1.7" fill="#E5C47A" fillOpacity="0.7" />
            <circle cx="184" cy="100" r="1.4" fill="#00A6A6" fillOpacity="0.6" />
            <circle cx="16" cy="100" r="1.2" fill="#C6A15B" fillOpacity="0.5" />
          </svg>
        </motion.div>
      )}

      {/* Ambient backlight */}
      <motion.div
        aria-hidden="true"
        className={`pointer-events-none absolute ${s.glow} rounded-full`}
        style={{
          background:
            'radial-gradient(circle, rgba(229,196,122,0.22) 0%, rgba(8,118,168,0.12) 38%, rgba(0,166,166,0.06) 55%, transparent 72%)',
        }}
        initial={shouldReveal ? { opacity: 0, scale: 0.7 } : false}
        animate={
          prefersReduced
            ? { opacity: 0.55, scale: 1 }
            : { opacity: [0.45, 0.75, 0.55], scale: [0.98, 1.04, 1] }
        }
        transition={
          prefersReduced
            ? { duration: 0 }
            : shouldReveal
              ? { duration: 1.8, ease: EASE_INSTITUTIONAL, times: [0, 0.55, 1] }
              : { duration: 5.5, repeat: Infinity, ease: 'easeInOut' }
        }
      />

      {/* Light sweep behind logo */}
      {shouldReveal && (
        <motion.div
          aria-hidden="true"
          className={`pointer-events-none absolute ${s.sweep} overflow-hidden rounded-full`}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 1.6, delay: 0.55, ease: 'easeInOut' }}
        >
          <motion.div
            className="absolute inset-y-0 w-1/3"
            style={{
              background:
                'linear-gradient(90deg, transparent, rgba(229,196,122,0.35), rgba(255,255,255,0.18), rgba(8,118,168,0.2), transparent)',
              filter: 'blur(8px)',
            }}
            initial={{ x: '-140%' }}
            animate={{ x: '320%' }}
            transition={{ duration: 1.4, delay: 0.6, ease: EASE_INSTITUTIONAL }}
          />
        </motion.div>
      )}

      {/* Logo mark - original asset, never distorted */}
      <motion.div
        className={`relative ${s.wrap}`}
        initial={shouldReveal ? { opacity: 0, scale: 0.94, filter: 'blur(10px) brightness(1.8)' } : false}
        animate={{ opacity: 1, scale: 1, filter: 'blur(0px) brightness(1)' }}
        transition={
          shouldReveal
            ? { duration: 1.1, delay: 0.15, ease: EASE_INSTITUTIONAL }
            : { duration: prefersReduced ? 0 : 0.4, ease: EASE_INSTITUTIONAL }
        }
      >
        <img
          src="/brand/zero-and-one-mark.png"
          alt="ZERO & ONE Emblem"
          width={317}
          height={230}
          loading="eager"
          decoding="async"
          className={`${s.mark} object-contain drop-shadow-[0_0_18px_rgba(198,161,91,0.28)]`}
          draggable={false}
        />

        {/* Settled edge light */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, transparent 45%, rgba(229,196,122,0.08) 60%, transparent 75%)',
          }}
          initial={shouldReveal ? { opacity: 0 } : false}
          animate={{ opacity: prefersReduced ? 0.4 : [0.25, 0.5, 0.25] }}
          transition={
            prefersReduced
              ? { duration: 0 }
              : { duration: 4.8, delay: shouldReveal ? 1.4 : 0, repeat: Infinity, ease: 'easeInOut' }
          }
        />
      </motion.div>
    </div>
  );
}
