'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/components/motion/usePrefersReducedMotion';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

const PILLARS = [
  {
    code: '01',
    title: 'Build from zero.',
    description:
      'Originate foundational software and intelligence architectures without relying on fragile derivative shortcuts.',
    detail:
      'Starting from zero means owning the core data model, security boundaries, and domain logic—ensuring our platforms remain maintainable, auditable, and independent across decades.',
    href: '/about/our-story',
    cta: 'Read Our Story',
  },
  {
    code: '02',
    title: 'Think independently.',
    description:
      'Question conventional orthodoxy through first-principles inquiry, empirical discipline, and intellectual clarity.',
    detail:
      'Every product thesis begins by stripping away market noise and evaluating the actual problem structure—from epistemic grounding in AI to risk visibility in decision intelligence.',
    href: '/research',
    cta: 'Explore Research',
  },
  {
    code: '03',
    title: 'Engineer intelligently.',
    description:
      'Unite modular software systems, verifiable AI, and zero-trust security into cohesive long-lived platforms.',
    detail:
      'Typed contracts, role-enforced access control, isolated compute kernels, and deterministic orchestration are engineered into the foundation rather than bolted on later.',
    href: '/technology',
    cta: 'Inspect Technology',
  },
  {
    code: '04',
    title: 'Innovate responsibly.',
    description:
      'Preserve human accountability, auditability, and epistemic rigor across every automated decision pipeline.',
    detail:
      'Automation and language intelligence must amplify human judgment—never obscure uncertainty or claim unverified certainty in high-consequence environments.',
    href: '/about/values',
    cta: 'Examine Values',
  },
  {
    code: '05',
    title: 'Create lasting impact.',
    description:
      'Design proprietary technology products built to serve institutions and industries across decades.',
    detail:
      'From foundational software systems to MIRACLE LAMP (In Development), we build enduring products with long-horizon stewardship.',
    href: '/products',
    cta: 'View Product Ecosystem',
  },
];

export function InteractivePhilosophy() {
  const [selected, setSelected] = useState(0);
  const prefersReduced = usePrefersReducedMotion();
  const current = PILLARS[selected];

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <div
          role="tablist"
          aria-label="ZERO & ONE Five Core Principles"
          className="divide-y divide-gold/20 border-y border-gold/20"
        >
          {PILLARS.map((pillar, idx) => {
            const active = selected === idx;
            return (
              <button
                key={pillar.code}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelected(idx)}
                className={`group relative grid w-full grid-cols-1 gap-2 px-4 py-5 text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-champagne sm:grid-cols-12 sm:items-center ${
                  active ? 'bg-navy/70' : 'hover:bg-navy/40'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="philosophy-indicator"
                    className="absolute left-0 top-0 h-full w-0.5 bg-champagne"
                    transition={{ duration: prefersReduced ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
                  />
                )}
                <div
                  className={`font-mono text-[10px] uppercase tracking-[0.2em] transition-colors duration-300 sm:col-span-3 ${
                    active ? 'text-champagne' : 'text-gold/80'
                  }`}
                >
                  {pillar.code} / PRINCIPLE
                </div>
                <div
                  className={`font-display text-xl leading-tight tracking-[-0.015em] transition-colors duration-300 sm:col-span-4 sm:text-2xl ${
                    active ? 'text-champagne' : 'text-ivory group-hover:text-champagne'
                  }`}
                >
                  {pillar.title}
                </div>
                <p className="text-sm leading-relaxed text-muted sm:col-span-5">
                  {pillar.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-5">
        <div className="editorial-surface flex h-full flex-col justify-between rounded-lg p-7 sm:p-9">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.code}
              initial={prefersReduced ? false : { opacity: 0, y: 14, filter: 'blur(3px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -10, filter: 'blur(2px)' }}
              transition={{ duration: prefersReduced ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-teal">
                  {current.code} / Starting From Zero
                </div>
                <span className="font-mono text-[10px] tracking-[0.2em] text-ivory/35">
                  {current.code}
                </span>
              </div>
              <h3 className="mt-4 font-display text-3xl leading-tight tracking-[-0.02em] text-ivory sm:text-4xl">
                {current.title}
              </h3>
              <div aria-hidden="true" className="editorial-rule my-5" />
              <p className="text-base leading-relaxed text-ivory/85">
                {current.detail}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 border-t border-gold/20 pt-5">
            <Link
              href={current.href}
              className="editorial-link group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-champagne transition-colors hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
            >
              <span>{current.cta}</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
