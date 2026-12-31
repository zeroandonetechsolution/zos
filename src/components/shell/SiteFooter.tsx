import Link from 'next/link';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { InfinityLightTrail } from '@/components/brand/InfinityLightTrail';
import { FadeReveal } from '@/components/motion/CinematicReveal';
import { SocialLinks } from '@/components/layout/SocialLinks';
import type { NavigationItemDTO, SiteSettingsDTO } from '@/lib/site-content';

interface SiteFooterProps {
  settings: SiteSettingsDTO;
  corporateLinks: NavigationItemDTO[];
  technologyLinks: NavigationItemDTO[];
  productLinks: NavigationItemDTO[];
  researchLinks: NavigationItemDTO[];
  legalLinks: NavigationItemDTO[];
  initiativesLinks: NavigationItemDTO[];
  connectLinks: NavigationItemDTO[];
}

const fallbackCorporate: NavigationItemDTO[] = [
  { label: 'About ZERO & ONE', href: '/about' },
  { label: 'Our Story', href: '/about/our-story' },
  { label: 'Vision & Mission', href: '/about/vision-and-mission' },
  { label: 'Core Values', href: '/about/values' },
  { label: 'Leadership', href: '/about/leadership' },
  { label: 'Company Profile', href: '/about/company-profile' },
];
const fallbackTechnology: NavigationItemDTO[] = [
  { label: 'Software Products', href: '/technology/software' },
  { label: 'Artificial Intelligence', href: '/technology/artificial-intelligence' },
  { label: 'Large Language Models', href: '/technology/large-language-models' },
  { label: 'Intelligent Automation', href: '/technology/automation' },
  { label: 'FinTech & Decision Intelligence', href: '/technology/fintech' },
  { label: 'Research & Development', href: '/technology/research-and-development' },
];
const fallbackProducts: NavigationItemDTO[] = [
  { label: 'Product Ecosystem', href: '/products' },
  { label: 'MIRACLE LAMP', href: '/products/miracle-lamp' },
  { label: 'HUMANITY LINK', href: '/products/humanity-link' },
  { label: 'ZOS PLANNER & MONITOR', href: '/products/planner-monitor' },
];
const fallbackResearch: NavigationItemDTO[] = [
  { label: 'Research & Publications', href: '/research' },
  { label: 'Technology Insights', href: '/insights' },
  { label: 'Company Announcements', href: '/announcements' },
  { label: 'Newsroom', href: '/newsroom' },
];
const fallbackLegal: NavigationItemDTO[] = [
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Terms & Conditions', href: '/terms-and-conditions' },
  { label: 'Cookie Policy', href: '/cookie-policy' },
  { label: 'Sitemap', href: '/sitemap.xml' },
];
const fallbackInitiatives: NavigationItemDTO[] = [
  { label: 'International Collaboration', href: '/initiatives/international-collaboration' },
  { label: 'Academic Collaboration', href: '/initiatives/academic-collaboration' },
  { label: 'Technology Education', href: '/initiatives/technology-education' },
  { label: 'Workshops and Training', href: '/initiatives/workshops-and-training' },
];
const fallbackConnect: NavigationItemDTO[] = [
  { label: 'Contact', href: '/contact' },
  { label: 'Business Enquiries', href: '/business-enquiries' },
  { label: 'Partnership Enquiries', href: '/partnership-enquiries' },
  { label: 'Careers', href: '/careers' },
];

export function SiteFooter({
  settings,
  corporateLinks,
  technologyLinks,
  productLinks,
  researchLinks,
  legalLinks,
  initiativesLinks,
  connectLinks,
}: SiteFooterProps) {
  const corp = corporateLinks.length ? corporateLinks : fallbackCorporate;
  const tech = technologyLinks.length ? technologyLinks : fallbackTechnology;
  const prod = productLinks.length ? productLinks : fallbackProducts;
  const res = researchLinks.length ? researchLinks : fallbackResearch;
  const legal = legalLinks.length ? legalLinks : fallbackLegal;
  const init = initiativesLinks.length ? initiativesLinks : fallbackInitiatives;
  const conn = connectLinks.length ? connectLinks : fallbackConnect;

  return (
    <footer className="relative overflow-hidden border-t border-gold/25 bg-midnight text-ivory">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-champagne/70 to-transparent"
      />
      <FadeReveal y={14} className="mx-auto max-w-[1440px] px-4 py-14 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-5">
            <BrandLogo variant="horizontal" size="md" />
            <div className="flex items-center gap-3">
              <InfinityLightTrail size="sm" />
            </div>
            <p className="font-heading italic text-base text-champagne/90">
              {settings.slogan}
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-muted">
              {settings.proposedLegalName
                ? `ZERO & ONE — ${settings.proposedLegalName} (proposed legal name; subject to confirmation). An emerging multi-product technology company developing software products, AI applications, LLM-based systems, intelligent automation platforms, fintech and other innovative digital products.`
                : 'ZERO & ONE — an emerging multi-product technology company developing software products, AI applications, LLM-based systems, intelligent automation platforms, fintech and other innovative digital products.'
              }
            </p>
            <p className="max-w-sm text-xs leading-relaxed text-muted/80">
              Leadership titles are founder-provided and have not been independently verified against statutory corporate records. Proposed board roles are not confirmed legal appointments. Biographies and qualifications are omitted pending founder confirmation.
            </p>
            {(settings.contactEmail || settings.contactPhone) && (
              <div className="space-y-1.5 font-mono text-xs text-ivory/80">
                {settings.contactEmail && (
                  <p>
                    Institutional Desk:{' '}
                    <a
                      href={`mailto:${settings.contactEmail}`}
                      className="text-champagne hover:underline"
                    >
                      {settings.contactEmail}
                    </a>
                  </p>
                )}
                {settings.contactPhone && (
                  <p>
                    Phone:{' '}
                    <a
                      href={`tel:${settings.contactPhone.replace(/[^\d+]/g, '')}`}
                      className="text-champagne hover:underline"
                    >
                      {settings.contactPhone}
                    </a>
                  </p>
                )}
              </div>
            )}
            {settings.socialLinks && settings.socialLinks.length > 0 && (
              <SocialLinks links={settings.socialLinks} size="sm" className="pt-1" />
            )}
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-gold">
              Corporate
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              {corp.map((l) => (
                <li key={l.href + l.label}>
                  <Link href={l.href} className="hover:text-champagne transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-gold">
              Technology
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              {tech.map((l) => (
                <li key={l.href + l.label}>
                  <Link href={l.href} className="hover:text-champagne transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-gold">
              Products
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              {prod.map((l) => (
                <li key={l.href + l.label}>
                  <Link href={l.href} className="hover:text-champagne transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-gold">
              Research &amp; Insights
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              {res.map((l) => (
                <li key={l.href + l.label}>
                  <Link href={l.href} className="hover:text-champagne transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-gold">
              Initiatives
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              {init.map((l) => (
                <li key={l.href + l.label}>
                  <Link href={l.href} className="hover:text-champagne transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-gold">
              Connect
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              {conn.map((l) => (
                <li key={l.href + l.label}>
                  <Link href={l.href} className="hover:text-champagne transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </FadeReveal>

      {/* Institutional Signature Bottom Strip */}
      <div className="border-t border-gold/20 bg-black/50">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-4 px-4 py-5 sm:flex-row sm:items-center sm:px-8">
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
            <span>
              &copy; {new Date().getFullYear()} ZERO &amp; ONE
            </span>
            <span className="hidden text-gold/40 sm:inline">|</span>
            <span className="font-heading italic text-ivory/85">
              {settings.slogan}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-muted">
            {legal.map((l) => (
              <Link
                key={l.href + l.label}
                href={l.href}
                className="hover:text-champagne transition-colors"
              >
                {l.label}
              </Link>
            ))}
            <span className="text-gold/30">|</span>
            <Link
              href="/donate"
              className="font-mono text-[11px] text-teal hover:text-champagne transition-colors"
            >
              Donate
            </Link>
            <Link
              href="/control-center"
              className="font-mono text-[11px] text-gold/80 hover:text-champagne transition-colors"
            >
              Control Center
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
