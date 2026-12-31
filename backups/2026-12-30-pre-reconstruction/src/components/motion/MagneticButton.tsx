'use client';

import { motion, useMotionValue, useSpring } from 'motion/react';
import type { ReactNode, MouseEvent } from 'react';
import { usePrefersReducedMotion } from '@/components/motion/usePrefersReducedMotion';

export function MagneticButton({ children, className = '' }: { children: ReactNode; className?: string }) {
  const prefersReduced = usePrefersReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.45 });
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.45 });

  function onMove(e: MouseEvent<HTMLDivElement>) {
    if (prefersReduced || window.matchMedia('(hover: none), (pointer: coarse)').matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.18);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.18);
  }
  function onLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div style={{ x: sx, y: sy }} onMouseMove={onMove} onMouseLeave={onLeave} className={`inline-block ${className}`}>
      {children}
    </motion.div>
  );
}
