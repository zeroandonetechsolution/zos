import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { CinematicBackground } from '@/components/motion/CinematicBackground';
import { CosmicGeometry } from '@/components/brand/CosmicGeometry';

export const metadata: Metadata = {
  title: '404 — Page Not Found',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="relative flex min-h-[70vh] flex-col items-center justify-center overflow-hidden bg-midnight px-4 text-center text-ivory">
      <CinematicBackground intensity="subtle" tone="cosmic" />
      <CosmicGeometry
        variant="orbital"
        className="pointer-events-none absolute left-1/2 top-1/2 hidden h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 opacity-[0.25] lg:block"
      />
      <div className="relative font-display text-[8rem] font-normal leading-none text-gold/20 select-none">404</div>
      <h1 className="relative mt-2 font-display text-4xl text-ivory">Page Not Found</h1>
      <p className="relative mt-4 max-w-md text-muted">
        The page you requested does not exist within the ZERO &amp; ONE platform. It may have been moved, archived, or the route is not yet published.
      </p>
      <div className="relative mt-8 flex flex-wrap items-center justify-center gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-medium text-midnight hover:bg-champagne"
        >
          Return Home
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-6 py-3 text-sm text-ivory hover:border-champagne"
        >
          Contact Institutional Desk
        </Link>
      </div>
    </div>
  );
}
