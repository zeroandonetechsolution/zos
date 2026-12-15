'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/components/motion/usePrefersReducedMotion';
import { ArrowRight, BookOpen, Clock, Search, Sparkles, X } from 'lucide-react';

export interface ArticleItemDTO {
  slug: string;
  title: string;
  summary: string;
  authorName?: string;
  readingTimeMinutes?: number;
  featured?: boolean;
  categoryName?: string | null;
  categorySlug?: string | null;
  publishedAt?: string;
  imageUrl?: string | null;
  imageAlt?: string | null;
}

const PAGE_SIZE = 6;

export function InsightsExplorer({ items }: { items: ArticleItemDTO[] }) {
  const prefersReduced = usePrefersReducedMotion();
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of items) {
      if (item.categorySlug && item.categoryName) {
        map.set(item.categorySlug, item.categoryName);
      }
    }
    return Array.from(map.entries()).map(([slug, name]) => ({ slug, name }));
  }, [items]);

  const featuredItem = useMemo(
    () => items.find((i) => i.featured) || items[0] || null,
    [items],
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesCat =
        activeCategory === 'all' || item.categorySlug === activeCategory;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        (item.authorName || '').toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [items, activeCategory, searchQuery]);

  const showSpotlight =
    Boolean(featuredItem) && activeCategory === 'all' && !searchQuery.trim();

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
      {/* Featured Essay Spotlight */}
      {showSpotlight && featuredItem && (
        <motion.article
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="glass-card group overflow-hidden rounded-xl"
        >
          <Link
            href={`/insights/${featuredItem.slug}`}
            className="grid grid-cols-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne lg:grid-cols-12"
          >
            <div className="relative min-h-[300px] overflow-hidden border-b border-gold/20 bg-midnight lg:col-span-5 lg:min-h-[440px] lg:border-b-0 lg:border-r">
              <img
                src={featuredItem.imageUrl || '/images/who-we-are-rotunda.jpg'}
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
                Featured Essay
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between px-5 pb-5 sm:px-6">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ivory/70">
                  ZERO &amp; ONE Editorial
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold/80">
                  01
                </span>
              </div>
            </div>

            <div className="flex flex-col justify-between p-7 sm:p-9 lg:col-span-7 lg:p-12">
              <div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[10px] uppercase tracking-[0.18em] text-gold">
                  {featuredItem.categoryName && (
                    <span className="text-teal">{featuredItem.categoryName}</span>
                  )}
                  <span>{featuredItem.authorName || 'ZERO & ONE Editorial'}</span>
                  <span className="inline-flex items-center gap-1 text-muted">
                    <Clock className="h-3.5 w-3.5" />
                    {featuredItem.readingTimeMinutes || 5} min read
                  </span>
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
                  Read Full Essay
                </span>
                <ArrowRight className="h-4 w-4 text-champagne transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          </Link>
        </motion.article>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-4 border-y border-gold/20 py-5 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter essays by category"
          className="flex flex-wrap gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'all'}
            onClick={() => {
              setActiveCategory('all');
              setVisibleCount(PAGE_SIZE);
            }}
            className={`relative isolate overflow-hidden rounded-full border px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-midnight ${
              activeCategory === 'all'
                ? 'border-gold text-midnight font-medium'
                : 'border-gold/25 text-ivory/80 hover:border-gold/60 hover:text-champagne'
            }`}
          >
            {activeCategory === 'all' && (
              <motion.span
                layoutId={prefersReduced ? undefined : 'insights-filter-pill'}
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                className="absolute inset-0 z-0 rounded-full bg-gold"
              />
            )}
            <span className="relative z-10">All Essays</span>
          </button>

          {categories.map((cat) => {
            const active = activeCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveCategory(cat.slug);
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
                    layoutId={prefersReduced ? undefined : 'insights-filter-pill'}
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 z-0 rounded-full bg-gold"
                  />
                )}
                <span className="relative z-10">{cat.name}</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-80">
          <label htmlFor="insights-search" className="sr-only">
            Search insights essays
          </label>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold/80" />
          <input
            id="insights-search"
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            placeholder="Search essays and perspectives..."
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

      {/* Article Grid */}
      {gridItems.length === 0 && !showSpotlight ? (
        <div className="glass-panel rounded-lg p-12 text-center">
          <p className="text-base text-muted">
            No published essays match the current filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('all');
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
            {gridItems.map((a, index) => (
              <motion.article
                key={a.slug}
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
                  href={`/insights/${a.slug}`}
                  className="flex h-full flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
                >
                  <div>
                    {a.imageUrl && (
                      <div className="relative h-44 overflow-hidden border-b border-gold/15 bg-midnight">
                        <img
                          src={a.imageUrl}
                          alt={a.imageAlt || a.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                    )}
                    <div className="p-7 sm:p-8">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gold/10 pb-3 font-mono text-[10px] uppercase tracking-[0.16em]">
                        <span className="inline-flex items-center gap-1.5 text-gold">
                          <BookOpen className="h-3.5 w-3.5" />
                          {a.categoryName || a.authorName || 'ZERO & ONE'}
                        </span>
                        <span className="text-muted">
                          {a.readingTimeMinutes || 5} min
                        </span>
                      </div>

                      <h3 className="mt-4 font-display text-[1.65rem] font-normal leading-[1.14] tracking-[-0.02em] text-ivory transition-colors group-hover:text-champagne">
                        {a.title}
                      </h3>

                      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">
                        {a.summary}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-gold/15 px-7 py-4 sm:px-8">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-champagne">
                      Read Essay
                    </span>
                    <ArrowRight className="h-4 w-4 text-champagne transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Load More */}
      {totalRemaining > 0 && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            className="inline-flex items-center gap-2 rounded-full border border-gold/45 bg-navy/60 px-7 py-3 font-mono text-[11px] uppercase tracking-[0.16em] text-champagne transition-colors hover:border-champagne hover:bg-gold/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
          >
            Load More Essays ({totalRemaining} remaining)
          </button>
        </div>
      )}
    </div>
  );
}
