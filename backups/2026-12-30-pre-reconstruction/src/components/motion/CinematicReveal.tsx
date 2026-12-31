'use client';

import {
  animate,
  motion,
  useInView,
  useScroll,
  useTransform,
} from 'motion/react';
import { usePrefersReducedMotion } from '@/components/motion/usePrefersReducedMotion';
import { useEffect, useRef, useState, type ReactNode } from 'react';

export const EASE_INSTITUTIONAL = [0.22, 1, 0.36, 1] as const;

interface FadeRevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
  x?: number;
  scale?: number;
  blur?: number;
  once?: boolean;
  amount?: number;
}

export function FadeReveal({
  children,
  delay = 0,
  className = '',
  y = 48,
  x = 0,
  scale = 0.97,
  blur = 10,
  once = true,
  amount = 0.16,
}: FadeRevealProps) {
  const prefersReduced = usePrefersReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y, x, scale, filter: `blur(${blur}px)` }}
      whileInView={{ opacity: 1, y: 0, x: 0, scale: 1, filter: 'blur(0px)' }}
      viewport={{ once, margin: '-60px', amount }}
      transition={{
        duration: prefersReduced ? 0 : 0.95,
        delay: prefersReduced ? 0 : delay,
        ease: EASE_INSTITUTIONAL,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SlideIn({
  children,
  direction = 'up',
  distance = 36,
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  direction?: 'left' | 'right' | 'up' | 'down';
  distance?: number;
  delay?: number;
  className?: string;
}) {
  const prefersReduced = usePrefersReducedMotion();
  const offset =
    direction === 'left'
      ? { x: -distance, y: 0 }
      : direction === 'right'
        ? { x: distance, y: 0 }
        : direction === 'down'
          ? { x: 0, y: -distance }
          : { x: 0, y: distance };

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, ...offset, scale: 0.97, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-60px', amount: 0.14 }}
      transition={{ duration: prefersReduced ? 0 : 0.85, delay: prefersReduced ? 0 : delay, ease: EASE_INSTITUTIONAL }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ImageReveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const prefersReduced = usePrefersReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, scale: 1.08, y: 24, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-60px', amount: 0.12 }}
      transition={{ duration: prefersReduced ? 0 : 1.05, delay: prefersReduced ? 0 : delay, ease: EASE_INSTITUTIONAL }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function HoverCard({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const prefersReduced = usePrefersReducedMotion();

  return (
    <motion.div
      whileHover={prefersReduced ? undefined : { y: -5, transition: { duration: 0.25, ease: EASE_INSTITUTIONAL } }}
      whileTap={prefersReduced ? undefined : { scale: 0.985 }}
      transition={{ duration: 0.22, ease: EASE_INSTITUTIONAL }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerGroupProps {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
}

export function StaggerGroup({
  children,
  className = '',
  staggerDelay = 0.1,
}: StaggerGroupProps) {
  const prefersReduced = usePrefersReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : 'hidden'}
      whileInView="visible"
      viewport={{ once: true, margin: '-60px', amount: 0.1 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: prefersReduced ? 0 : staggerDelay,
            delayChildren: prefersReduced ? 0 : 0.12,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = '',
  y = 28,
}: {
  children: ReactNode;
  className?: string;
  y?: number;
}) {
  const prefersReduced = usePrefersReducedMotion();

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y, scale: 0.96, filter: 'blur(6px)' },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          transition: { duration: prefersReduced ? 0 : 0.85, ease: EASE_INSTITUTIONAL },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ParallaxBackdrop({
  children,
  className = '',
  offset = 36,
}: {
  children: ReactNode;
  className?: string;
  offset?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, offset]);

  if (prefersReduced) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }} className="h-full w-full will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

export function ReadingProgressBar() {
  const prefersReduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll();

  if (prefersReduced) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: scrollYProgress }}
      className="fixed inset-x-0 top-20 z-30 h-[2px] origin-left bg-gradient-to-r from-gold via-champagne to-teal"
    />
  );
}

export function AnimatedCounter({
  value,
  prefix = '',
  suffix = '',
  padZero = false,
  className = '',
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  padZero?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-20px' });
  const prefersReduced = usePrefersReducedMotion();
  const [display, setDisplay] = useState(prefersReduced ? value : 0);

  useEffect(() => {
    if (prefersReduced || !inView) {
      setDisplay(value);
      return;
    }
    const controls = animate(0, value, {
      duration: 0.9,
      ease: EASE_INSTITUTIONAL,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [inView, prefersReduced, value]);

  const formatted = padZero && display < 10 ? `0${display}` : String(display);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

export function AmbientOrb({ className = '' }: { className?: string }) {
  const prefersReduced = usePrefersReducedMotion();

  if (prefersReduced) {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none rounded-full bg-radial from-gold/12 via-teal/5 to-transparent blur-3xl ${className}`}
      />
    );
  }

  return (
    <motion.div
      aria-hidden="true"
      animate={{ opacity: [0.4, 0.72, 0.4], scale: [1, 1.12, 1], x: [0, 18, 0], y: [0, -12, 0] }}
      transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
      className={`pointer-events-none rounded-full bg-radial from-gold/18 via-teal/8 to-transparent blur-3xl ${className}`}
    />
  );
}

export function MiracleLampGrid() {
  const prefersReduced = usePrefersReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-55"
    >
      <div className="gold-grid-backdrop absolute inset-0" />
      {!prefersReduced && (
        <>
          <motion.div
            animate={{ x: ['-20%', '120%'] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-y-0 w-64 bg-gradient-to-r from-transparent via-teal/12 to-transparent"
          />
          <motion.div
            animate={{ opacity: [0.2, 0.45, 0.2] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 bg-radial from-gold/8 via-transparent to-transparent"
          />
        </>
      )}
    </div>
  );
}

export function TypewriterText({
  text,
  speedMs = 34,
  delayMs = 200,
  className = '',
}: {
  text: string;
  speedMs?: number;
  delayMs?: number;
  className?: string;
}) {
  const prefersReduced = usePrefersReducedMotion();
  const [count, setCount] = useState(text.length);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (prefersReduced) {
      setCount(text.length);
      return;
    }
    setCount(0);
    setStarted(false);
    const startTimer = setTimeout(() => setStarted(true), delayMs);
    return () => clearTimeout(startTimer);
  }, [text, delayMs, prefersReduced]);

  useEffect(() => {
    if (!started || prefersReduced) return;
    if (count >= text.length) return;
    const t = setTimeout(() => setCount((c) => c + 1), speedMs);
    return () => clearTimeout(t);
  }, [started, count, text.length, speedMs, prefersReduced]);

  return (
    <span className={`relative inline-block ${className}`}>
      <span className="sr-only">{text}</span>
      {/* Invisible full-text sizer prevents any layout shift during typing */}
      <span aria-hidden="true" className="invisible select-none">
        {text}
      </span>
      <span aria-hidden="true" className="absolute inset-0">
        {prefersReduced ? text : text.slice(0, count)}
      </span>
    </span>
  );
}

export function TechNetworkBackdrop() {
  const prefersReduced = usePrefersReducedMotion();

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 800 320"
      fill="none"
      className="pointer-events-none absolute right-0 top-0 h-full w-auto opacity-35"
    >
      <motion.path
        d="M80 260 L240 140 L420 190 L610 70 L760 120"
        stroke="#C6A15B"
        strokeWidth="1.2"
        initial={prefersReduced ? false : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 0.85 }}
        transition={{ duration: prefersReduced ? 0 : 1.6, ease: EASE_INSTITUTIONAL }}
      />
      <motion.path
        d="M140 80 L310 220 L520 110 L710 240"
        stroke="#00A6A6"
        strokeWidth="1"
        strokeDasharray="4 6"
        initial={prefersReduced ? false : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 0.7 }}
        transition={{ duration: prefersReduced ? 0 : 1.8, delay: prefersReduced ? 0 : 0.2, ease: EASE_INSTITUTIONAL }}
      />
      {[
        [240, 140],
        [420, 190],
        [610, 70],
        [310, 220],
        [520, 110],
      ].map(([cx, cy], idx) => (
        <motion.circle
          key={idx}
          cx={cx}
          cy={cy}
          r="4"
          fill={idx % 2 === 0 ? '#E5C47A' : '#00A6A6'}
          initial={prefersReduced ? false : { opacity: 0, scale: 0.5 }}
          animate={
            prefersReduced
              ? { opacity: 0.75, scale: 1 }
              : { opacity: [0.5, 1, 0.5], scale: [0.9, 1.2, 0.9] }
          }
          transition={
            prefersReduced
              ? { duration: 0 }
              : { duration: 3 + idx * 0.4, delay: 0.5 + idx * 0.1, repeat: Infinity, ease: 'easeInOut' }
          }
          style={{ transformOrigin: `${cx}px ${cy}px` }}
        />
      ))}
    </svg>
  );
}
