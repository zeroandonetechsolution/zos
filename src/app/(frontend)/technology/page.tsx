import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getPublishedTechnologies } from '@/lib/site-content';
import { TechEcosystemIcon } from '@/components/home/TechEcosystemIcon';
import {
  FadeReveal,
  StaggerGroup,
  StaggerItem,
} from '@/components/motion/CinematicReveal';
import { InteractiveCard } from '@/components/motion/InteractiveCard';
import { PageAtmosphere } from '@/components/atmosphere/PageAtmosphere';
import { NeuralNetwork } from '@/components/brand/NeuralNetwork';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Technology Ecosystem',
  description:
    'Explore ZERO & ONE’s core technology capabilities across software products, artificial intelligence, large language models, intelligent automation, and decision intelligence.',
};

export default async function TechnologyPage() {
  const technologies = await getPublishedTechnologies();

  return (
    <div className="bg-midnight text-ivory" data-page-identity="intelligence">
      <section className="relative overflow-hidden border-b border-gold/25 py-20 sm:py-24">
        <PageAtmosphere identity="intelligence" />
        <div className="absolute inset-0">
          <img
            src="/images/ecosystem-infinity.jpg"
            alt=""
            className="h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-midnight/70 via-midnight/88 to-midnight" />
        </div>
        <NeuralNetwork className="pointer-events-none absolute right-0 top-1/2 hidden h-[420px] w-[560px] -translate-y-1/2 opacity-70 lg:block" />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-8">
          <FadeReveal>
            <div className="max-w-3xl">
              <div className="kicker-line">The Intelligence</div>
              <h1 className="mt-5 font-display text-4xl sm:text-6xl text-ivory">
                A Convergence of Technology.
              </h1>
              <p className="mt-5 text-lg leading-relaxed text-ivory/80">
                From intelligent software to advanced AI, ZERO &amp; ONE builds a unified ecosystem of innovation engineered for long-term institutional impact.
              </p>
            </div>
          </FadeReveal>
        </div>
      </section>

      <SectionTransition tone="teal" />

      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8">
        <StaggerGroup
          staggerDelay={0.06}
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {technologies.map((item) => {
            const tech = (item as unknown) as {
              slug: string;
              name: string;
              shortTagline?: string;
              summary?: string;
              iconKey?: string;
            };
            return (
              <StaggerItem key={tech.slug} className="flex">
                <InteractiveCard className="flex w-full" intensity={5}>
                <Link
                  href={`/technology/${tech.slug}`}
                  className="group glass-panel flex w-full flex-col justify-between rounded-lg p-8 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1"
                >
                <div>
                  <div className="flex items-center justify-between">
                    <TechEcosystemIcon
                      iconKey={tech.iconKey}
                      className="h-8 w-8 text-gold transition-transform group-hover:scale-110 group-hover:text-champagne"
                    />
                    <span className="font-mono text-[11px] uppercase tracking-widest text-teal">
                      {tech.shortTagline}
                    </span>
                  </div>
                  <h2 className="mt-6 font-heading text-2xl text-ivory group-hover:text-champagne">
                    {tech.name}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    {tech.summary}
                  </p>
                </div>

                <div className="mt-8 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-champagne">
                  <span>Inspect Capability</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
                </Link>
                </InteractiveCard>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </section>
    </div>
  );
}
