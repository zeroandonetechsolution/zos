'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { TouchEvent as ReactTouchEvent } from 'react';
import Link from 'next/link';
import * as Dialog from '@radix-ui/react-dialog';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  MoveHorizontal,
  Printer,
  X,
} from 'lucide-react';
import {
  GAZETTE_ISSUE,
  GAZETTE_PAGES,
  type GazetteSettings,
} from '@/content/newsletter';
import {
  GazetteFleuron,
  GazetteStar,
} from '@/components/newsletter/GazetteArt';
import {
  GazettePrintStack,
  GazetteSheet,
} from '@/components/newsletter/GazetteSheet';
import { usePrefersReducedMotion } from '@/components/motion/usePrefersReducedMotion';

/** Canonical sheet size: 11 × 8.5 in at 96 CSS px per inch (landscape). */
const SHEET_WIDTH = 1056;
const SHEET_HEIGHT = 816;
const FLIP_DURATION_MS = 880;
const MOBILE_QUERY = '(max-width: 900px)';

function SheetBack() {
  return (
    <div className="gz-turn-back">
      <GazetteFleuron className="gz-turn-back-fleuron" />
      <span className="gz-turn-back-mark">Z&amp;O</span>
      <span className="gz-turn-back-text">The Zero &amp; One Gazette</span>
      <GazetteStar className="gz-turn-back-star" />
      <span className="gz-turn-back-text">The Build From Zero Edition</span>
    </div>
  );
}

interface FlipState {
  from: number;
  to: number;
  dir: 'next' | 'prev';
  id: number;
}

export function GazetteReader({ settings }: { settings: GazetteSettings }) {
  const [current, setCurrent] = useState(0);
  const [flip, setFlip] = useState<FlipState | null>(null);
  const [mobileDir, setMobileDir] = useState<'next' | 'prev' | 'idle'>('idle');
  const [mobileKey, setMobileKey] = useState(0);
  const [contentsOpen, setContentsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [scale, setScale] = useState(0.72);

  const prefersReduced = usePrefersReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const flipIdRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const totalPages = GAZETTE_PAGES.length;
  const page = GAZETTE_PAGES[current];
  const busy = Boolean(flip);

  /* Track the single-column, touch-friendly layout. */
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  /* Fit the canonical sheet inside the reading stage on desktop. */
  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;

    const measure = () => {
      const rect = node.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const arrowGutter = rect.width >= 640 ? 84 : 44;
      const availableWidth = Math.max(240, rect.width - arrowGutter);
      const availableHeight = Math.max(280, rect.height - 4);
      const nextScale = Math.max(
        0.3,
        Math.min(availableWidth / SHEET_WIDTH, availableHeight / SHEET_HEIGHT, 1.04),
      );
      setScale((previous) =>
        Math.abs(previous - nextScale) > 0.004 ? nextScale : previous,
      );
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [isMobile]);

  /* End the 3D turn once the sheet has swung away. */
  useEffect(() => {
    if (!flip) return;
    const timer = window.setTimeout(() => setFlip(null), FLIP_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [flip]);

  const goTo = useCallback(
    (target: number) => {
      if (busy || target === current || target < 0 || target >= totalPages) return;
      const direction: 'next' | 'prev' = target > current ? 'next' : 'prev';
      const from = current;
      setCurrent(target);

      if (isMobile || prefersReduced) {
        setMobileDir(direction);
        setMobileKey((key) => key + 1);
        return;
      }

      flipIdRef.current += 1;
      setFlip({ from, to: target, dir: direction, id: flipIdRef.current });
    },
    [busy, current, isMobile, prefersReduced, totalPages],
  );

  const goNext = useCallback(() => goTo(current + 1), [current, goTo]);
  const goPrev = useCallback(() => goTo(current - 1), [current, goTo]);

  /* Keyboard navigation: arrow keys turn the sheet, Home / End jump. */
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      if (contentsOpen) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
      } else if (event.key === 'Home') {
        event.preventDefault();
        goTo(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        goTo(totalPages - 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [contentsOpen, goNext, goPrev, goTo, totalPages]);

  /* On phones the next sheet starts at the top of the stage. */
  useEffect(() => {
    if (!isMobile || mobileKey === 0) return;
    const node = stageRef.current;
    if (!node) return;
    node.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'start',
    });
  }, [isMobile, mobileKey, prefersReduced]);

  const onTouchStart = (event: ReactTouchEvent<HTMLDivElement>) => {
    if (!isMobile || event.touches.length !== 1) return;
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const onTouchEnd = (event: ReactTouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || !isMobile || event.changedTouches.length !== 1) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 58 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
    if (dx < 0) goNext();
    else goPrev();
  };

  const baseKey = `base-${current}-${isMobile ? mobileKey : 0}`;
  const baseMobileClass =
    isMobile && mobileDir !== 'idle' ? ` gz-mobile-${mobileDir}` : '';
  const bookWidth = SHEET_WIDTH * scale;
  const bookHeight = SHEET_HEIGHT * scale;

  return (
    <div className="gz-root">
      {/* ------------------------------ screen UI ------------------------------ */}
      <div className="gz-screen">
        <header className="gz-topbar">
          <div className="gz-topbar-in">
            <Link
              href="/"
              className="gz-brand"
              aria-label="ZERO & ONE — return to the corporate site"
            >
              <span className="gz-brand-seal" aria-hidden="true">
                <img
                  src="/brand/zero-and-one-mark.png"
                  alt=""
                  width={317}
                  height={230}
                />
              </span>
              <span className="gz-brand-copy">
                <span className="gz-brand-name">The Zero &amp; One Gazette</span>
                <span className="gz-brand-sub">
                  The Build From Zero Edition · Vol. I, No. 01
                </span>
              </span>
            </Link>

            <span className="gz-topbar-meta">
              A ten-page demonstration edition
            </span>

            <div className="gz-topbar-actions">
              <button
                type="button"
                className="gz-bar-btn gz-bar-menu"
                onClick={() => setContentsOpen(true)}
                aria-label="Open contents"
                aria-haspopup="dialog"
              >
                <BookOpen size={15} aria-hidden="true" />
                <span className="gz-btn-label">Contents</span>
              </button>
              <button
                type="button"
                className="gz-bar-btn gz-bar-print"
                onClick={() => window.print()}
                aria-label="Print the ten-page gazette"
              >
                <Printer size={15} aria-hidden="true" />
                <span className="gz-btn-label">Print</span>
              </button>
              <a
                className="gz-bar-btn gz-bar-primary"
                href={GAZETTE_ISSUE.pdfHref}
                download
                aria-label="Download the ten-page PDF"
              >
                <Download size={15} aria-hidden="true" />
                <span className="gz-btn-label">Download PDF</span>
                <span className="gz-btn-short">PDF</span>
              </a>
              <Link href="/" className="gz-bar-link gz-bar-back">
                Back to ZERO &amp; ONE <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </header>

        <div className="gz-reader-body">
          {/* --------------------------- contents rail --------------------------- */}
          <aside className="gz-rail gz-rail-left" aria-label="Edition contents">
            <div className="gz-rail-issue">
              <span className="gz-rail-kicker">The Zero &amp; One Gazette</span>
              <p className="gz-rail-issue-title">
                The Build From Zero Edition
              </p>
              <p className="gz-rail-meta">Vol. I · No. 01 · Ten Sheets</p>
            </div>
            <div className="gz-rail-rule" aria-hidden="true" />
            <div className="gz-rail-label">
              <span>Contents</span>
              <span>Page</span>
            </div>
            <ol className="gz-toc">
              {GAZETTE_PAGES.map((item, index) => (
                <li key={item.number}>
                  <button
                    type="button"
                    className="gz-toc-btn"
                    onClick={() => goTo(index)}
                    aria-current={index === current ? 'page' : undefined}
                    aria-label={`Sheet ${item.number}: ${item.label}`}
                    disabled={busy}
                  >
                    <span className="gz-toc-num">{item.number}</span>
                    <span className="gz-toc-copy">
                      <span className="gz-toc-title">{item.label}</span>
                      <span className="gz-toc-sub">{item.subtitle}</span>
                    </span>
                    <ArrowRight
                      className="gz-toc-arrow"
                      size={13}
                      aria-hidden="true"
                    />
                  </button>
                </li>
              ))}
            </ol>
            <div className="gz-rail-progress">
              <div className="gz-progress-head">
                <span>Reading progress</span>
                <span>
                  {page.number} / {totalPages}
                </span>
              </div>
              <div className="gz-progress-track" aria-hidden="true">
                <span
                  className="gz-progress-fill"
                  style={{ width: `${((current + 1) / totalPages) * 100}%` }}
                />
              </div>
            </div>
          </aside>

          {/* ------------------------------- reader ------------------------------ */}
          <main className="gz-main" aria-label="The Zero and One Gazette reader">
            <div
              ref={stageRef}
              className={`gz-stage${busy ? ' gz-stage-flipping' : ''}`}
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
            >
              <div
                className="gz-book"
                style={{ width: bookWidth, height: bookHeight }}
              >
                <div className="gz-book-pages" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <div className="gz-book-shadow" aria-hidden="true" />

                <button
                  type="button"
                  className="gz-arrow gz-arrow-prev"
                  onClick={goPrev}
                  disabled={current === 0 || busy}
                  aria-label="Previous sheet"
                >
                  <ChevronLeft size={22} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="gz-arrow gz-arrow-next"
                  onClick={goNext}
                  disabled={current === totalPages - 1 || busy}
                  aria-label="Next sheet"
                >
                  <ChevronRight size={22} aria-hidden="true" />
                </button>

                <div
                  key={baseKey}
                  className={`gz-layer gz-layer-base${baseMobileClass}`}
                >
                  <div
                    className="gz-scaler"
                    style={{ transform: `scale(${scale})` }}
                  >
                    <GazetteSheet
                      pageIndex={current}
                      settings={settings}
                      onNavigate={goTo}
                    />
                  </div>
                </div>

                {flip && !isMobile ? (
                  <div
                    key={`ghost-${flip.id}`}
                    className={`gz-layer gz-layer-ghost gz-flip-${flip.dir}`}
                    aria-hidden="true"
                  >
                    <div
                      className="gz-scaler"
                      style={{ transform: `scale(${scale})` }}
                    >
                      <div className="gz-turner">
                        <div className="gz-face gz-face-front">
                          <GazetteSheet
                            pageIndex={flip.from}
                            settings={settings}
                          />
                        </div>
                        <div className="gz-face gz-face-back">
                          <SheetBack />
                        </div>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="gz-controls">
              <button
                type="button"
                className="gz-nav-btn gz-nav-prev"
                onClick={goPrev}
                disabled={current === 0 || busy}
                aria-label="Previous sheet"
              >
                <ArrowLeft size={15} aria-hidden="true" />
                <span className="gz-nav-label">Previous Sheet</span>
                <span className="gz-nav-short">Prev</span>
              </button>

              <div className="gz-dots" role="group" aria-label="Jump to sheet">
                {GAZETTE_PAGES.map((item, index) => (
                  <button
                    key={item.number}
                    type="button"
                    className="gz-dot"
                    onClick={() => goTo(index)}
                    disabled={busy}
                    aria-label={`Sheet ${item.number}: ${item.label}`}
                    aria-current={index === current ? 'page' : undefined}
                  >
                    {item.number}
                  </button>
                ))}
              </div>

              <div className="gz-mobile-count" aria-hidden="true">
                <span>
                  {page.number} <small>/ {totalPages}</small>
                </span>
                <span>{page.label}</span>
              </div>

              <button
                type="button"
                className="gz-nav-btn gz-nav-next"
                onClick={goNext}
                disabled={current === totalPages - 1 || busy}
                aria-label="Next sheet"
              >
                <span className="gz-nav-label">Next Sheet</span>
                <span className="gz-nav-short">Next</span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>

            <p className="gz-sr-only" aria-live="polite" aria-atomic="true">
              Sheet {page.number} of {totalPages}: {page.label}. {page.blurb}
            </p>
          </main>

          {/* ---------------------------- reading notes --------------------------- */}
          <aside className="gz-rail gz-rail-right" aria-label="Reading notes">
            <div className="gz-now">
              <span className="gz-now-label">Now Reading</span>
              <div className="gz-now-number-row">
                <span className="gz-now-number">{page.number}</span>
                <span className="gz-now-of">/ {totalPages}</span>
              </div>
              <h2 className="gz-now-title">{page.railTitle}</h2>
              <p className="gz-now-blurb">{page.blurb}</p>
            </div>

            <div className="gz-rail-tips">
              <div className="gz-tip-row">
                <span className="gz-key" aria-hidden="true">
                  ←
                </span>
                <span className="gz-key" aria-hidden="true">
                  →
                </span>
                <span>Turn the sheet</span>
              </div>
              <div className="gz-tip-row">
                <span className="gz-tip-icon" aria-hidden="true">
                  <MoveHorizontal size={13} />
                </span>
                <span>Paper shifts. Ideas stay.</span>
              </div>
              <div className="gz-tip-row gz-tip-row-quiet">
                <span>Ten sheets · One edition</span>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* ------------------------------ contents drawer ------------------------------ */}
      <Dialog.Root open={contentsOpen} onOpenChange={setContentsOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="gz-dialog-overlay" />
          <Dialog.Content className="gz-dialog" aria-describedby={undefined}>
            <div className="gz-dialog-head">
              <div>
                <Dialog.Title className="gz-dialog-title">Contents</Dialog.Title>
                <p className="gz-dialog-sub">
                  The Build From Zero Edition · Ten Sheets
                </p>
              </div>
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="gz-dialog-close"
                  aria-label="Close contents"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </Dialog.Close>
            </div>

            <ol className="gz-dialog-list">
              {GAZETTE_PAGES.map((item, index) => (
                <li key={item.number}>
                  <button
                    type="button"
                    className="gz-dialog-item"
                    aria-current={index === current ? 'page' : undefined}
                    onClick={() => {
                      setContentsOpen(false);
                      goTo(index);
                    }}
                  >
                    <span className="gz-dialog-num">{item.number}</span>
                    <span className="gz-dialog-copy">
                      <strong>{item.label}</strong>
                      <small>{item.subtitle}</small>
                    </span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ol>

            <div className="gz-dialog-foot">
              <Link href="/" className="gz-dialog-foot-link">
                <ArrowLeft size={13} aria-hidden="true" /> Back to ZERO &amp; ONE
              </Link>
              <a
                href={GAZETTE_ISSUE.pdfHref}
                download
                className="gz-dialog-foot-link"
              >
                <Download size={13} aria-hidden="true" /> Download PDF
              </a>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* ------------------------- print-only 10-page edition ------------------------- */}
      <GazettePrintStack settings={settings} />
    </div>
  );
}
