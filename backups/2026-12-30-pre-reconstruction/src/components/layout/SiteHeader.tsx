'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect, useMemo } from 'react';
import {
  ChevronDown,
  Search,
  ArrowRight,
  Menu,
  X,
  Loader2,
  HeartHandshake,
} from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/components/motion/usePrefersReducedMotion';
import { BrandLogo } from '@/components/brand/BrandLogo';
import type { NavigationItemDTO } from '@/lib/site-content';

const FALLBACK_NAV: NavigationItemDTO[] = [
  { label: 'Home', href: '/' },
  {
    label: 'About',
    href: '/about',
    children: [
      { label: 'Overview', href: '/about' },
      { label: 'Our Story', href: '/about/our-story' },
      { label: 'Vision & Mission', href: '/about/vision-and-mission' },
      { label: 'Values', href: '/about/values' },
      { label: 'Leadership', href: '/about/leadership' },
      { label: 'Company Profile', href: '/about/company-profile' },
      { label: 'Contact', href: '/contact', description: 'Institutional enquiries & desk' },
    ],
  },
  {
    label: 'Technology',
    href: '/technology',
    children: [
      { label: 'Ecosystem Overview', href: '/technology' },
      { label: 'Software Products', href: '/technology/software' },
      { label: 'Artificial Intelligence', href: '/technology/artificial-intelligence' },
      { label: 'Large Language Models', href: '/technology/large-language-models' },
      { label: 'Intelligent Automation', href: '/technology/automation' },
      { label: 'FinTech & Decision Intelligence', href: '/technology/fintech' },
      { label: 'Research & Development', href: '/technology/research-and-development' },
    ],
  },
  {
    label: 'Products',
    href: '/products',
    children: [
      { label: 'Product Ecosystem', href: '/products' },
      { label: 'MIRACLE LAMP', href: '/products/miracle-lamp' },
      { label: 'HUMANITY LINK', href: '/products/humanity-link' },
      { label: 'ZERO & ONE PLANNER & MONITOR', href: '/products/planner-monitor' },
    ],
  },
  {
    label: 'Research',
    href: '/research',
    children: [
      { label: 'Research Notes', href: '/research' },
      { label: 'R&D Lab Focus', href: '/technology/research-and-development' },
    ],
  },
  {
    label: 'Insights',
    href: '/insights',
    children: [
      { label: 'Editorial Insights', href: '/insights' },
      { label: 'Newsroom', href: '/newsroom' },
      { label: 'Careers', href: '/careers', description: 'Careers & speculative enquiries' },
    ],
  },
  { label: 'Donate', href: '/donate' },
];

function reorganizeNavItems(rawItems: NavigationItemDTO[]): NavigationItemDTO[] {
  const source = rawItems.length > 0 ? rawItems : FALLBACK_NAV;
  const filtered = source.filter(
    (item) =>
      item.href !== '/contact' &&
      item.href !== '/careers' &&
      item.href !== '/donate',
  );

  const normalized = filtered.map((item) => {
    if (item.href === '/about') {
      const existing = item.children ?? [];
      const hasContact = existing.some((c) => c.href === '/contact');
      return {
        ...item,
        children: hasContact
          ? existing
          : [
              ...existing,
              {
                label: 'Contact',
                href: '/contact',
                description: 'Institutional enquiries & desk',
              },
            ],
      };
    }
    if (item.href === '/insights') {
      const existing = item.children ?? [];
      const hasCareers = existing.some((c) => c.href === '/careers');
      return {
        ...item,
        children: hasCareers
          ? existing
          : [
              ...existing,
              {
                label: 'Careers',
                href: '/careers',
                description: 'Careers & speculative enquiries',
              },
            ],
      };
    }
    return item;
  });

  return [...normalized, { label: 'Donate', href: '/donate' }];
}

interface SearchResultItem {
  type: string;
  title: string;
  href: string;
  excerpt?: string;
}

export function SiteHeader({ navItems }: { navItems: NavigationItemDTO[] }) {
  const pathname = usePathname();
  const prefersReduced = usePrefersReducedMotion();
  const items = useMemo(() => reorganizeNavItems(navItems), [navItems]);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedMobile, setExpandedMobile] = useState<Record<string, boolean>>({});
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResultItem[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [pathname]);

  useEffect(() => {
    if (!searchOpen) return;
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchResults([]);
      return;
    }

    const handle = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/v1/search?q=${encodeURIComponent(trimmed)}`);
        if (res.ok) {
          const data = (await res.json()) as { results?: SearchResultItem[] };
          setSearchResults(data.results ?? []);
        }
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 240);

    return () => clearTimeout(handle);
  }, [searchQuery, searchOpen]);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="glass-header sticky top-0 z-40">
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-8"
      >
        <div className="flex min-w-0 shrink-0 items-center gap-4 xl:gap-5">
          <BrandLogo variant="horizontal" size="md" className="min-w-0" />
          <div className="hidden h-7 w-px bg-gold/25 xl:block" aria-hidden="true" />
        </div>

        {/* Desktop Navigation Links */}
        <div className="hidden min-w-0 items-center gap-1 lg:flex xl:gap-1.5">
          {items.map((item) => {
            const hasChildren = Boolean(item.children && item.children.length > 0);
            const active = isActive(item.href);
            const isDonate = item.href === '/donate';

            if (isDonate) {
              return (
                <Link
                  key={item.label}
                  href="/donate"
                  aria-current={active ? 'page' : undefined}
                  className={`ml-1 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] transition-all ${
                    active
                      ? 'border-gold bg-gold text-midnight font-semibold shadow-md'
                      : 'border-gold/45 bg-gold/10 text-champagne hover:border-champagne hover:bg-gold/20'
                  }`}
                >
                  <HeartHandshake className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            }

            return (
              <div
                key={item.label}
                className="relative"
                onMouseEnter={() => hasChildren && setOpenDropdown(item.label)}
                onMouseLeave={() => hasChildren && setOpenDropdown(null)}
                onFocus={() => hasChildren && setOpenDropdown(item.label)}
                onBlur={(e) => {
                  if (hasChildren && !e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setOpenDropdown(null);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setOpenDropdown(null);
                }}
              >
                <div className="flex items-center">
                  <Link
                    href={item.href}
                    aria-expanded={hasChildren ? openDropdown === item.label : undefined}
                    className={`relative whitespace-nowrap px-3 py-2 text-sm tracking-wide transition-colors duration-300 ${
                      active
                        ? 'text-champagne'
                        : 'text-ivory/85 hover:text-champagne'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1">
                      {item.label}
                      {hasChildren && (
                        <ChevronDown
                          className={`h-3.5 w-3.5 text-gold/80 transition-transform duration-200 ${
                            openDropdown === item.label ? 'rotate-180 text-champagne' : ''
                          }`}
                          aria-hidden="true"
                        />
                      )}
                    </span>
                    {active && (
                      <motion.span
                        layoutId={prefersReduced ? undefined : 'nav-active-indicator'}
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        aria-hidden="true"
                        className="absolute inset-x-3 bottom-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent"
                      />
                    )}
                  </Link>
                </div>

                <AnimatePresence>
                  {hasChildren && openDropdown === item.label && (
                    <motion.div
                      initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? undefined : { opacity: 0, y: 4 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute left-0 top-full w-72 pt-2"
                    >
                      <div className="glass-panel rounded-md p-2">
                        {item.children?.map((child) => (
                          <Link
                            key={child.href + child.label}
                            href={child.href}
                            onClick={() => setOpenDropdown(null)}
                            className="group block rounded px-3 py-2.5 transition-all duration-200 hover:bg-gold/10 hover:translate-x-0.5"
                          >
                            <div className="text-sm font-medium text-ivory transition-colors group-hover:text-champagne">
                              {child.label}
                            </div>
                            {child.description && (
                              <div className="mt-0.5 text-xs text-muted">
                                {child.description}
                              </div>
                            )}
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-3">
          <Dialog.Root open={searchOpen} onOpenChange={setSearchOpen}>
            <Dialog.Trigger asChild>
              <button
                type="button"
                aria-label="Search platform content"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gold/25 text-ivory/85 transition-colors hover:border-gold hover:text-champagne"
              >
                <Search className="h-4 w-4" />
              </button>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm" />
              <Dialog.Content className="glass-modal fixed left-1/2 top-24 z-50 w-[92vw] max-w-2xl -translate-x-1/2 rounded-lg p-6">
                <div className="flex items-center justify-between border-b border-gold/20 pb-3">
                  <Dialog.Title className="font-heading text-lg text-champagne">
                    Search ZERO &amp; ONE
                  </Dialog.Title>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Close search"
                      className="rounded p-1 text-muted hover:text-ivory"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </Dialog.Close>
                </div>
                <div className="mt-4">
                  <label htmlFor="site-search-input" className="sr-only">
                    Search pages, products, research, and insights
                  </label>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gold/80" />
                    <input
                      id="site-search-input"
                      type="search"
                      autoFocus
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search Miracle Lamp, AI research, technologies, insights..."
                      className="w-full rounded border border-gold/30 bg-midnight py-2.5 pl-10 pr-4 text-sm text-ivory placeholder:text-muted focus:border-champagne focus:outline-none"
                    />
                  </div>
                </div>
                <div className="mt-4 max-h-80 overflow-y-auto">
                  {searching && (
                    <div className="flex items-center gap-2 py-6 text-sm text-muted">
                      <Loader2 className="h-4 w-4 animate-spin text-gold" />
                      Searching verified records...
                    </div>
                  )}
                  {!searching && searchQuery.trim() && searchResults.length === 0 && (
                    <p className="py-6 text-sm text-muted">
                      No published records matched &ldquo;{searchQuery}&rdquo;.
                    </p>
                  )}
                  {!searching && searchResults.length > 0 && (
                    <ul className="divide-y divide-gold/15">
                      {searchResults.map((res) => (
                        <li key={res.type + res.href}>
                          <Link
                            href={res.href}
                            onClick={() => setSearchOpen(false)}
                            className="block py-3 px-2 rounded hover:bg-gold/10 transition-colors"
                          >
                            <div className="flex items-center justify-between gap-3">
                              <span className="font-medium text-ivory">{res.title}</span>
                              <span className="font-mono text-[10px] uppercase tracking-widest text-gold">
                                {res.type}
                              </span>
                            </div>
                            {res.excerpt && (
                              <p className="mt-1 line-clamp-2 text-xs text-muted">
                                {res.excerpt}
                              </p>
                            )}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>

          <Link
            href="/contact"
            className="hidden items-center gap-2 whitespace-nowrap rounded-full border border-gold/55 bg-midnight/70 px-4 py-2 text-xs font-medium tracking-wider text-champagne transition-all hover:border-champagne hover:bg-gold/15 xl:inline-flex xl:px-5"
          >
            <span>Building Tomorrow</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded border border-gold/25 text-ivory lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={prefersReduced ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Mobile Navigation"
            className="border-t border-gold/20 bg-navy/98 px-6 py-5 lg:hidden max-h-[80vh] overflow-y-auto"
          >
            <ul className="space-y-3">
              {items.map((item) => {
                const hasChildren = Boolean(item.children && item.children.length > 0);
                const isDonate = item.href === '/donate';
                const isExpanded = Boolean(expandedMobile[item.label]);

                if (isDonate) {
                  return (
                    <li key={item.label} className="border-b border-gold/10 pb-3">
                      <Link
                        href="/donate"
                        onClick={() => setMobileOpen(false)}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-gold/55 bg-gold/15 px-5 py-2.5 font-mono text-xs uppercase tracking-[0.18em] text-champagne transition-colors hover:bg-gold/25"
                      >
                        <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                }

                return (
                  <li key={item.label} className="border-b border-gold/10 pb-3">
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className="block font-heading text-base text-ivory hover:text-champagne"
                      >
                        {item.label}
                      </Link>
                      {hasChildren && (
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          aria-label={`Toggle ${item.label} submenu`}
                          onClick={() =>
                            setExpandedMobile((prev) => ({
                              ...prev,
                              [item.label]: !prev[item.label],
                            }))
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded border border-gold/20 text-gold hover:border-champagne hover:text-champagne"
                        >
                          <ChevronDown
                            className={`h-4 w-4 transition-transform duration-200 ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                      )}
                    </div>

                    <AnimatePresence>
                      {hasChildren && isExpanded && (
                        <motion.ul
                          initial={prefersReduced ? false : { opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
                          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                          className="mt-2 ml-3 space-y-1.5 overflow-hidden border-l border-gold/20 pl-3"
                        >
                          {item.children?.map((child) => (
                            <li key={child.href + child.label}>
                              <Link
                                href={child.href}
                                onClick={() => setMobileOpen(false)}
                                className="block py-1 text-sm text-muted hover:text-champagne"
                              >
                                {child.label}
                              </Link>
                            </li>
                          ))}
                        </motion.ul>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>

            <div className="mt-5">
              <Link
                href="/contact"
                onClick={() => setMobileOpen(false)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-gold/60 px-5 py-2.5 text-sm font-medium text-champagne"
              >
                Building Tomorrow
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
