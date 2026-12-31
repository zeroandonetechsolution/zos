'use client';

import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'motion/react';
import type { ReactNode, MouseEvent } from 'react';
import { usePrefersReducedMotion } from '@/components/motion/usePrefersReducedMotion';

interface InteractiveCardProps {
  children: ReactNode;
  className?: string;
  /** Disable tilt on compact/touch layouts by keeping effect subtle */
  intensity?: number;
}

export function InteractiveCard({ children, className = '', intensity = 8 }: InteractiveCardProps) {
  const prefersReduced = usePrefersReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 180, damping: 20, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 180, damping: 20, mass: 0.6 });
  const rotateX = useTransform(sy, [-0.5, 0.5], [intensity, -intensity]);
  const rotateY = useTransform(sx, [-0.5, 0.5], [-intensity, intensity]);
  const glowX = useTransform(sx, [-0.5, 0.5], ['20%', '80%']);
  const glowY = useTransform(sy, [-0.5, 0.5], ['20%', '80%']);
  const glow = useMotionTemplate`radial-gradient(420px circle at ${glowX} ${glowY}, rgba(229,196,122,0.16), rgba(0,166,166,0.06) 35%, transparent 65%)`;

  function onMove(e: MouseEvent<HTMLDivElement>) {
    if (prefersReduced) return;
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }

  function onLeave() {
    mx.set(0);
    my.set(0);
  }

  if (prefersReduced) {
    return <div className={`relative ${className}`}>{children}</div>;
  }

  return (
    <motion.div
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ rotateX, rotateY, transformPerspective: 1200 }}
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 220, damping: 22 }}
      className={`relative will-change-transform [transform-style:preserve-3d] ${className}`}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: glow }}
      />
      <div className="relative h-full rounded-[inherit]">{children}</div>
    </motion.div>
  );
}
