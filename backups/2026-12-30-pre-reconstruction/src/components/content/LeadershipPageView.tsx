import Image from 'next/image';
import Link from 'next/link';
import { AboutSectionNav } from './AboutSectionNav';
import type { CorporatePageData } from './CorporatePageView';
import { LEADERSHIP_PROFILES, type LeadershipProfile } from '@/content/leadership';
import {
  FadeReveal,
  StaggerGroup,
  StaggerItem,
} from '@/components/motion/CinematicReveal';
import { InteractiveCard } from '@/components/motion/InteractiveCard';
import { PageAtmosphere } from '@/components/atmosphere/PageAtmosphere';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';

/**
 * Per-leader accent lighting, aligned with the Product Ecosystem palette.
 * These are presentation tokens only; they do not add or imply profile facts.
 */
const LEADER_ATMOSPHERES = [
  {
    accentSoft: 'rgba(229,196,122,0.18)',
    glowColor: 'rgba(198,161,91,0.2)',
  },
  {
    accentSoft: 'rgba(0,166,166,0.18)',
    glowColor: 'rgba(0,166,166,0.17)',
  },
  {
    accentSoft: 'rgba(8,118,168,0.18)',
    glowColor: 'rgba(8,118,168,0.17)',
  },
] as const;

function PortraitPlate({ profile }: { profile: LeadershipProfile }) {
  if (profile.portrait) {
    return (
      <Image
        src={profile.portrait.src}
        alt={profile.portrait.alt}
        fill
        sizes="(min-width: 768px) 42vw, 100vw"
        className="object-cover object-center transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
      />
    );
  }

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <div className="gold-grid-backdrop absolute inset-0 opacity-[0.16]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_38%,rgba(198,161,91,0.2),transparent_58%),linear-gradient(155deg,#0b1b27_0%,#050708_100%)]" />
      <svg
        viewBox="0 0 400 500"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
      >
        <circle cx="200" cy="238" r="164" stroke="#C6A15B" strokeOpacity="0.12" />
        <circle cx="200" cy="238" r="128" stroke="#C6A15B" strokeOpacity="0.19" />
        <circle cx="200" cy="238" r="96" stroke="#00A6A6" strokeOpacity="0.16" strokeDasharray="3 9" />
        <circle cx="200" cy="238" r="68" stroke="#C6A15B" strokeOpacity="0.12" strokeDasharray="2 10" />
        <path d="M200 52V424M16 238H384" stroke="#C6A15B" strokeOpacity="0.1" />
        <path d="M200 110L305 238L200 366L95 238Z" stroke="#C6A15B" strokeOpacity="0.12" />
        <path d="M200 76V110M200 366V400" stroke="#E5C47A" strokeOpacity="0.28" strokeWidth="1.2" />
        <circle cx="200" cy="76" r="2.5" fill="#E5C47A" fillOpacity="0.55" />
        <circle cx="384" cy="238" r="2" fill="#00A6A6" fillOpacity="0.5" />
        <circle cx="16" cy="238" r="2" fill="#C6A15B" fillOpacity="0.45" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center px-6">
        <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-ivory/40">
          Portrait
        </span>
        <span className="mt-7 font-display text-[7.5rem] leading-none tracking-[-0.05em] text-champagne/85 sm:text-[9rem] md:text-[8rem] lg:text-[11rem]">
          {profile.initials}
        </span>
        <span className="mt-8 h-px w-12 bg-gold/45" />
        <span className="mt-4 font-mono text-[9px] uppercase tracking-[0.24em] text-ivory/45">
          {profile.role}
        </span>
      </div>
    </div>
  );
}

function LeaderSection({
  profile,
  index,
  total,
}: {
  profile: LeadershipProfile;
  index: number;
  total: number;
}) {
  const atmosphere = LEADER_ATMOSPHERES[index % LEADER_ATMOSPHERES.length];
  const headingId = `leader-${profile.slug}`;

  return (
    <StaggerItem>
      <InteractiveCard className="group" intensity={3}>
        <article
          aria-labelledby={headingId}
          className="glass-card grid grid-cols-1 overflow-hidden rounded-lg md:grid-cols-12"
          style={{ borderColor: atmosphere.accentSoft }}
        >
          <div
            className="relative aspect-[4/5] overflow-hidden border-b border-gold/20 bg-midnight md:col-span-5 md:aspect-auto md:h-full md:min-h-[500px] md:border-b-0 md:border-r lg:min-h-[560px]"
            style={{
              backgroundImage: `radial-gradient(ellipse at 32% 18%, ${atmosphere.glowColor}, transparent 62%)`,
            }}
          >
            <PortraitPlate profile={profile} />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/5"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-midnight/90 via-midnight/30 to-transparent"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between px-5 pb-5 sm:px-6">
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ivory/70">
                ZERO &amp; ONE
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold/80">
                {String(index + 1).padStart(2, '0')}
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-between p-7 sm:p-9 md:col-span-7 lg:p-12 xl:p-14">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
                  Leadership
                </span>
                <span className="inline-flex items-center rounded-full border border-champagne/40 bg-gold/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-champagne">
                  {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                </span>
              </div>

              <h2
                id={headingId}
                className="mt-7 font-display text-4xl leading-none text-ivory sm:text-5xl lg:mt-9 xl:text-6xl"
              >
                {profile.name}
              </h2>
              <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.22em] text-champagne/90">
                {profile.role}
              </p>
              {profile.additionalRole && (
                <p className="mt-2 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-gold/85">
                  <span>{profile.additionalRole}</span>
                  {profile.proposedRole && (
                    <span className="rounded-full border border-teal/45 bg-teal/10 px-2.5 py-0.5 text-[9px] text-teal">
                      Proposed — not a legal appointment
                    </span>
                  )}
                </p>
              )}

              <div aria-hidden="true" className="mt-8 h-px w-16 bg-gold/45" />

              <p className="mt-8 max-w-2xl text-base leading-relaxed text-ivory/85">
                {profile.summary}
              </p>
              {profile.governanceNote && (
                <p className="mt-4 max-w-2xl border-l border-gold/35 pl-4 text-xs leading-relaxed text-muted">
                  Governance note: {profile.governanceNote}
                </p>
              )}
            </div>

            <div className="mt-10 flex items-center justify-between border-t border-gold/20 pt-5">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                ZERO &amp; ONE
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold/75">
                Official Leadership
              </span>
            </div>
          </div>
        </article>
      </InteractiveCard>
    </StaggerItem>
  );
}

export function LeadershipPageView({ page }: { page: CorporatePageData }) {
  const headline = page.heroHeadline || 'Leadership Driving Product Innovation.';
  const subheadline =
    page.heroSubheadline ||
    'The leadership team of Zero & One Tech Solution Pvt., Ltd., responsible for product vision, company direction, and technology execution.';

  return (
    <div className="bg-midnight text-ivory" data-page-identity="origin">
      <section className="relative overflow-hidden border-b border-gold/25 bg-gradient-to-b from-navy/60 to-midnight py-20 sm:py-24">
        <PageAtmosphere identity="origin" intensity="subtle" />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-8">
          <FadeReveal>
            <div className="max-w-3xl">
              <div className="kicker-line">{page.kicker || 'Leadership & Governance'}</div>
              <h1 className="mt-5 font-display text-4xl text-ivory sm:text-6xl">
                {headline}
              </h1>
              <p className="mt-5 text-lg leading-relaxed text-ivory/80">{subheadline}</p>
            </div>
          </FadeReveal>

          <AboutSectionNav
            activePath={page.routePath || '/about/leadership'}
            className="mt-12"
          />
        </div>
      </section>

      <SectionTransition tone="gold" />

      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8">
        <StaggerGroup staggerDelay={0.08} className="space-y-10">
          {LEADERSHIP_PROFILES.map((profile, index) => (
            <LeaderSection
              key={profile.slug}
              profile={profile}
              index={index}
              total={LEADERSHIP_PROFILES.length}
            />
          ))}
        </StaggerGroup>

        <div className="mt-12 flex flex-col gap-4 border-t border-gold/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-xs leading-relaxed text-muted">
            Leadership names, titles, and designations are founder-provided and have not been
            independently verified against statutory corporate records. Proposed board roles are
            not confirmed legal appointments. Personal biographies, qualifications, and prior
            experience are omitted pending founder confirmation.
          </p>
          <div className="flex flex-wrap gap-6 font-mono text-[10px] uppercase tracking-[0.18em]">
            <Link
              href="/about/company-profile"
              className="rounded-sm text-gold/85 transition-colors hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
            >
              Company Profile
            </Link>
            <Link
              href="/contact"
              className="rounded-sm text-gold/85 transition-colors hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
            >
              Contact
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
