'use client';

import * as Dialog from '@radix-ui/react-dialog';
import Link from 'next/link';
import { Play, X, ArrowRight } from 'lucide-react';
import { BrandLogo } from '@/components/brand/BrandLogo';

export function WatchStoryButton() {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <button
          type="button"
          className="group inline-flex items-center gap-3 rounded-full border border-gold/45 bg-midnight/70 px-6 py-3.5 text-sm font-medium text-ivory transition-all duration-300 hover:border-champagne hover:bg-navy hover:shadow-[0_0_0_1px_rgba(229,196,122,0.2)] active:scale-[0.98]"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-gold/70 text-champagne transition-all duration-300 group-hover:border-champagne group-hover:bg-gold/15 group-hover:scale-110">
            <Play className="h-3 w-3 fill-current ml-0.5" />
          </span>
          <span>Watch Our Story</span>
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md" />
        <Dialog.Content className="glass-modal fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-3xl -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-lg">
          <div className="relative aspect-video w-full overflow-hidden border-b border-gold/20 bg-midnight">
            <img
              src="/images/who-we-are-rotunda.jpg"
              alt="ZERO & ONE Classical Rotunda Architectural Vision"
              width={1376}
              height={768}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/50 to-transparent" />
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close story modal"
                className="absolute right-4 top-4 rounded-full border border-gold/30 bg-midnight/80 p-2 text-ivory hover:border-champagne hover:text-champagne"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>

            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
              <div className="mb-3">
                <BrandLogo variant="horizontal" href="" size="sm" />
              </div>
              <Dialog.Title className="font-display text-3xl sm:text-4xl text-ivory">
                Build From Zero, Powered By Innovation.
              </Dialog.Title>
              <Dialog.Description className="mt-2 max-w-2xl text-sm leading-relaxed text-ivory/85">
                Zero &amp; One Tech Solution Pvt., Ltd. was founded on a straightforward architectural conviction: lasting technological capability must be engineered from first principles, owned end-to-end, and governed with institutional clarity.
              </Dialog.Description>
            </div>
          </div>

          <div className="grid gap-6 p-6 sm:grid-cols-3 sm:p-8">
            <div>
              <div className="font-mono text-xs uppercase tracking-widest text-gold">
                01 / Question
              </div>
              <p className="mt-2 text-sm text-muted">
                Examine systems from the foundation up rather than accepting inherited complexity.
              </p>
            </div>
            <div>
              <div className="font-mono text-xs uppercase tracking-widest text-gold">
                02 / Explore
              </div>
              <p className="mt-2 text-sm text-muted">
                Unite software engineering, AI, LLMs, and decision intelligence across product directions.
              </p>
            </div>
            <div>
              <div className="font-mono text-xs uppercase tracking-widest text-gold">
                03 / Discover
              </div>
              <p className="mt-2 text-sm text-muted">
                Develop resilient product directions—beginning with MIRACLE LAMP (In Development)—built for enduring impact.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gold/20 bg-midnight/70 px-6 py-4 sm:px-8">
            <span className="font-mono text-xs text-muted">
              ZERO &amp; ONE INSTITUTIONAL BRIEFING
            </span>
            <Link
              href="/about/our-story"
              className="inline-flex items-center gap-2 text-sm font-medium text-champagne hover:underline"
            >
              Read Full Corporate Story
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
