'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/components/motion/usePrefersReducedMotion';
import { ArrowRight, Calendar, Newspaper, Search, Sparkles, X } from 'lucide-react';

export interface NewsItemDTO {
  slug: string;
  title: string;
  announcementType: string;
  summary: string;
  featured?: boolean;
  publishedDate?: string;
  imageUrl?: string | null;
  imageAlt?: string | null;
}

const FILTER_OPTIONS = [
  { key: 'all', label: 'All Dispatches' },
  { key: 'corporate_announcement', label: 'Corporate' },
  { key: 'product_announcement', label: 'Products' },
  { key: 'press_release', label: 'Press Releases' },
  { key: 'engineering_update', label: 'Engineering' },
];

const PAGE_SIZE = 6;

function formatTypeLabel(type: string) {
  return type.replace(/_/g, ' ');
}

function formatDate(dateStr?: string) {
  if (!dateStr) return null;
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function NewsroomExplorer({ items }: { items: NewsItemDTO[] }) {
  const prefersReduced = usePrefersReducedMotion();
  const [activeType, setActiveType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  const featuredItem = useMemo(
    () => items.find((i) => i.featured) || items[0] || null,
    [items],
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesType =
        activeType === 'all' || item.announcementType === activeType;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [items, activeType, searchQuery]);

  const showSpotlight =
    Boolean(featuredItem) && activeType === 'all' && !searchQuery.trim();

  const gridItems = useMemo(() => {
    const list = showSpotlight
      ? filteredItems.filter((i) => i.slug !== featuredItem?.slug)
      : filteredItems;
    return list.slice(0, visibleCount);
  }, [filteredItems, showSpotlight, featuredItem, visibleCount]);

  const totalRemaining = useMemo(() => {
    const totalList = showSpotlight
      ? filteredItems.filter((i) => i.slug !== featuredItem?.slug)
      : filteredItems;
    return Math.max(0, totalList.length - visibleCount);
  }, [filteredItems, showSpotlight, featuredItem, visibleCount]);

  return (
    <div className="space-y-12">
      {/* Featured Dispatch Spotlight */}
      {showSpotlight && featuredItem && (
        <motion.article
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="glass-card group overflow-hidden rounded-xl"
        >
          <Link
            href={`/newsroom/${featuredItem.slug}`}
            className="grid grid-cols-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne lg:grid-cols-12"
          >
            <div className="flex flex-col justify-between p-7 sm:p-9 lg:col-span-7 lg:p-12">
              <div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[10px] uppercase tracking-[0.18em]">
                  <span className="inline-flex items-center gap-1.5 text-teal">
                    <Newspaper className="h-3.5 w-3.5" />
                    {formatTypeLabel(featuredItem.announcementType)}
                  </span>
                  {featuredItem.publishedDate && (
                    <span className="inline-flex items-center gap-1.5 text-muted">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(featuredItem.publishedDate)}
                    </span>
                  )}
                </div>

                <h2 className="mt-6 font-display text-4xl font-normal leading-[1.06] tracking-[-0.025em] text-ivory transition-colors group-hover:text-champagne sm:text-5xl">
                  {featuredItem.title}
                </h2>

                <div aria-hidden="true" className="mt-6 h-px w-16 bg-gold/45" />

                <p className="mt-6 max-w-2xl text-base leading-relaxed text-ivory/80">
                  {featuredItem.summary}
                </p>
              </div>

              <div className="mt-9 flex items-center justify-between border-t border-gold/20 pt-5">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-champagne">
                  Read Official Dispatch
                </span>
                <ArrowRight className="h-4 w-4 text-champagne transition-transform group-hover:translate-x-1" />
              </div>
            </div>

            <div className="relative min-h-[300px] overflow-hidden border-t border-gold/20 bg-midnight lg:order-2 lg:col-span-5 lg:min-h-[440px] lg:border-l lg:border-t-0">
              <img
                src={featuredItem.imageUrl || '/images/hero-scene.jpg'}
                alt={featuredItem.imageAlt || featuredItem.title}
                className="absolute inset-0 h-full w-full object-cover opacity-80 transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/25 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/5"
              />
              <div className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-midnight/85 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-champagne backdrop-blur-sm">
                <Sparkles className="h-3 w-3" />
                Featured Dispatch
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between px-5 pb-5 sm:px-6">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ivory/70">
                  ZERO &amp; ONE Newsroom
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold/80">
                  01
                </span>
              </div>
            </div>
          </Link>
        </motion.article>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-4 border-y border-gold/20 py-5 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter dispatches by announcement type"
          className="flex flex-wrap gap-2"
        >
          {FILTER_OPTIONS.map((opt) => {
            const active = activeType === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveType(opt.key);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`relative isolate overflow-hidden rounded-full border px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-midnight ${
                  active
                    ? 'border-gold text-midnight font-medium'
                    : 'border-gold/25 text-ivory/80 hover:border-gold/60 hover:text-champagne'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : 'newsroom-filter-pill'}
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 z-0 rounded-full bg-gold"
                  />
                )}
                <span className="relative z-10">{opt.label}</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-80">
          <label htmlFor="newsroom-search" className="sr-only">
            Search newsroom dispatches
          </label>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold/80" />
          <input
            id="newsroom-search"
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            placeholder="Search announcements..."
            className="w-full rounded-full border border-gold/30 bg-navy/60 py-2 pl-10 pr-9 text-sm text-ivory placeholder:text-muted focus:border-champagne focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne/40"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ivory"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Dispatch Grid */}
      {gridItems.length === 0 && !showSpotlight ? (
        <div className="glass-panel rounded-lg p-12 text-center">
          <p className="text-base text-muted">
            No published dispatches match the current filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveType('all');
              setSearchQuery('');
            }}
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-gold/40 px-5 py-2 font-mono text-xs uppercase tracking-wider text-champagne hover:bg-gold/10"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {gridItems.map((n, index) => (
              <motion.article
                key={n.slug}
                layout={!prefersReduced}
                initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, scale: 0.98 }}
                transition={{
                  duration: 0.45,
                  delay: prefersReduced ? 0 : Math.min(index * 0.05, 0.25),
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group glass-card flex flex-col justify-between overflow-hidden rounded-lg transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1"
              >
                <Link
                  href={`/newsroom/${n.slug}`}
                  className="flex h-full flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
                >
                  <div>
                    {n.imageUrl && (
                      <div className="relative h-44 overflow-hidden border-b border-gold/15 bg-midnight">
                        <img
                          src={n.imageUrl}
                          alt={n.imageAlt || n.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                    )}
                    <div className="p-7 sm:p-8">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gold/10 pb-3 font-mono text-[10px] uppercase tracking-[0.16em]">
                        <span className="inline-flex items-center gap-1.5 text-teal">
                          <Newspaper className="h-3.5 w-3.5" />
                          {formatTypeLabel(n.announcementType)}
                        </span>
                        {n.publishedDate && (
                          <span className="text-muted">
                            {formatDate(n.publishedDate)}
                          </span>
                        )}
                      </div>

                      <h3 className="mt-4 font-display text-[1.65rem] font-normal leading-[1.14] tracking-[-0.02em] text-ivory transition-colors group-hover:text-champagne">
                        {n.title}
                      </h3>

                      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">
                        {n.summary}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-gold/15 px-7 py-4 sm:px-8">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-champagne">
                      Read Dispatch
                    </span>
                    <ArrowRight className="h-4 w-4 text-champagne transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Pagination / Load More */}
      {totalRemaining > 0 && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            className="inline-flex items-center gap-2 rounded-full border border-gold/45 bg-navy/60 px-7 py-3 font-mono text-[11px] uppercase tracking-[0.16em] text-champagne transition-colors hover:border-champagne hover:bg-gold/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
          >
            Load More Dispatches ({totalRemaining} remaining)
          </button>
        </div>
      )}
    </div>
  );
}
