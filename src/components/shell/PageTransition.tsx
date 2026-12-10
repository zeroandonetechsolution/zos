'use client';

import { motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/components/motion/usePrefersReducedMotion';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { EASE_INSTITUTIONAL } from '@/components/motion/CinematicReveal';

export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const prefersReduced = usePrefersReducedMotion();

  return (
    <>
      {/* Cosmic glow intensification between routes */}
      {!prefersReduced && (
        <motion.div
          key={`glow-${pathname}`}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[55] bg-gold/10 origin-center"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1.2, opacity: [0, 0.35, 0] }}
          transition={{ duration: 0.7, ease: EASE_INSTITUTIONAL }}
        />
      )}

      {/* Champagne-to-teal light sweep */}
      {!prefersReduced && (
        <motion.div
          key={`sweep-${pathname}`}
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-60 h-px origin-left bg-gradient-to-r from-transparent via-champagne to-teal"
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: [0, 1, 0] }}
          transition={{ duration: 0.9, ease: EASE_INSTITUTIONAL }}
        />
      )}

      <motion.div
        key={pathname}
        initial={prefersReduced ? false : { opacity: 0, y: 18, filter: 'blur(6px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{
          duration: prefersReduced ? 0 : 0.6,
          ease: EASE_INSTITUTIONAL,
        }}
        className="min-h-full"
      >
        {children}
      </motion.div>
    </>
  );
}
