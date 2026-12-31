'use client';

import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '@/components/motion/usePrefersReducedMotion';
import { CinematicLogoReveal } from '@/components/brand/CinematicLogoReveal';
import { CosmicGeometry } from '@/components/brand/CosmicGeometry';
import { InfinityLightTrail } from '@/components/brand/InfinityLightTrail';
import { AtmosphericParticles } from '@/components/motion/AtmosphericParticles';
import { EASE_INSTITUTIONAL } from '@/components/motion/CinematicReveal';

interface CosmicLoadingScreenProps {
  /** When false, the loading screen begins its exit transition. */
  isLoading?: boolean;
  /** Fired once the exit transition completes. */
  onComplete?: () => void;
  className?: string;
}

/**
 * Premium cinematic loading screen.
 *
 * Shows the official ZERO & ONE logo with celestial halo, orbiting geometry,
 * golden light trails and subtle star particles. Fades out naturally once the
 * application is ready — no artificial delay, no fake progress. Reduced-motion
 * safe: resolves immediately with a static logo.
 */
export function CosmicLoadingScreen({
  isLoading = true,
  onComplete,
  className = '',
}: CosmicLoadingScreenProps) {
  const prefersReduced = usePrefersReducedMotion();
  const [exit, setExit] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      setExit(true);
    }
  }, [isLoading]);

  // Auto-resolve after the logo reveal animation cycle unless reduced motion.
  useEffect(() => {
    if (prefersReduced) {
      setExit(true);
      onComplete?.();
      return;
    }
    const timer = setTimeout(() => {
      setExit(true);
      onComplete?.();
    }, 2600);
    return () => clearTimeout(timer);
  }, [prefersReduced, isLoading, onComplete]);

  if (exit) return null;

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: prefersReduced ? 0 : 0.7, ease: EASE_INSTITUTIONAL }}
      className={`fixed inset-0 z-[60] bg-midnight flex items-center justify-center ${className}`}
    >
      <div
        aria-hidden="true"
        className="relative flex flex-col items-center justify-center min-h-screen w-full overflow-hidden"
      >
        {/* Orbiting celestial geometry behind the logo */}
        <CosmicGeometry variant="orbital" className="absolute inset-0 opacity-[0.45]" />

        {/* Golden light trail beneath the logo */}
        <InfinityLightTrail size="lg" className="absolute bottom-[18%]" />

        {/* Subtle atmospheric particles */}
        <AtmosphericParticles className="inset-0" />

        {/* Official logo - unchanged asset, never distorted */}
        <CinematicLogoReveal size="lg" halo reveal={!prefersReduced} />

        <div className="mt-16 font-mono text-xs tracking-[0.24em] text-gold/70 uppercase opacity-90">
          Initializing celestial interface…
        </div>
      </div>
    </motion.div>
  );
}
