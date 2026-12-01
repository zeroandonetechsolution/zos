'use client';

import {
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

export const EASE_INSTITUTIONAL = [0.22, 1, 0.36, 1] as const;

interface FadeRevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}

export function FadeReveal({
  children,
  delay = 0,
  className = '',
  y = 18,
}: FadeRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.65, delay, ease: EASE_INSTITUTIONAL }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SlideIn({
  children,
  direction = 'up',
  distance = 24,
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  direction?: 'left' | 'right' | 'up' | 'down';
  distance?: number;
  delay?: number;
  className?: string;
}) {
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
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.65, delay, ease: EASE_INSTITUTIONAL }}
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
  return (
    <motion.div
      initial={{ opacity: 0, scale: 1.04 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.8, delay, ease: EASE_INSTITUTIONAL }}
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
  return (
    <motion.div
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.992 }}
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
  staggerDelay = 0.07,
}: StaggerGroupProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-40px' }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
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
  y = 16,
}: {
  children: ReactNode;
  className?: string;
  y?: number;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.6, ease: EASE_INSTITUTIONAL },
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
  const prefersReduced = useReducedMotion();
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
  const prefersReduced = useReducedMotion();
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
  const prefersReduced = useReducedMotion();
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
  const prefersReduced = useReducedMotion();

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
      animate={{ opacity: [0.35, 0.58, 0.35], scale: [1, 1.06, 1] }}
      transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
      className={`pointer-events-none rounded-full bg-radial from-gold/15 via-teal/6 to-transparent blur-3xl ${className}`}
    />
  );
}

export function MiracleLampGrid() {
  const prefersReduced = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-45"
    >
      <div className="gold-grid-backdrop absolute inset-0" />
      {!prefersReduced && (
        <motion.div
          animate={{ x: ['-10%', '110%'] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-y-0 w-48 bg-gradient-to-r from-transparent via-teal/10 to-transparent"
        />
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
  const prefersReduced = useReducedMotion();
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
  const prefersReduced = useReducedMotion();

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 800 320"
      fill="none"
      className="pointer-events-none absolute right-0 top-0 h-full w-auto opacity-25"
    >
      <motion.path
        d="M80 260 L240 140 L420 190 L610 70 L760 120"
        stroke="#C6A15B"
        strokeWidth="1"
        initial={prefersReduced ? false : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 0.7 }}
        transition={{ duration: 1.4, ease: EASE_INSTITUTIONAL }}
      />
      <motion.path
        d="M140 80 L310 220 L520 110 L710 240"
        stroke="#00A6A6"
        strokeWidth="0.9"
        strokeDasharray="4 6"
        initial={prefersReduced ? false : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 0.6 }}
        transition={{ duration: 1.6, delay: 0.2, ease: EASE_INSTITUTIONAL }}
      />
      {[
        [240, 140],
        [420, 190],
        [610, 70],
        [310, 220],
        [520, 110],
      ].map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r="3.5"
          fill={idx % 2 === 0 ? '#E5C47A' : '#00A6A6'}
        />
      ))}
    </svg>
  );
}
