import type { Metadata } from 'next';
import { Mail, Globe2, Linkedin, Youtube } from 'lucide-react';
import { getSiteSettings } from '@/lib/site-content';
import { ContactForm } from '@/components/contact/ContactForm';
import { StaggerGroup, StaggerItem } from '@/components/motion/CinematicReveal';
import { SignalWave } from '@/components/brand/SignalWave';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
import {
  EditorialHero,
  EditorialPageFooter,
  EditorialPageSection,
  EditorialRow,
  EditorialSectionHeader,
} from '@/components/content/Editorial';
import { JsonLd } from '@/components/seo/JsonLd';
import { COMPANY, breadcrumbJsonLd } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Contact ZERO & ONE | Product-Based Technology Company' },
  description:
    'Contact ZERO & ONE Tech Solution Private Limited for software product development, AI products, LLM solutions, technology platforms, partnerships, and corporate enquiries. Leadership: Founder & CEO Jegatheeshwar, Managing Director Angel Rubi, Director Thanunathan.',
  alternates: { canonical: '/contact' },
  openGraph: {
    title: 'Contact ZERO & ONE',
    description: 'Contact ZERO & ONE Tech Solution Private Limited for product development, AI products, LLM solutions, and partnership enquiries.',
    url: '/contact',
    type: 'website',
    images: [{ url: '/brand/logo-mark.png', alt: 'ZERO & ONE' }],
  },
  twitter: { card: 'summary_large_image', title: 'Contact ZERO & ONE', description: 'Contact ZERO & ONE Tech Solution Private Limited for product, AI, and partnership enquiries.', images: ['/brand/logo-mark.png'] },
};

export default async function ContactPage() {
  const settings = await getSiteSettings();

  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'ContactPage', '@id': `${COMPANY.siteUrl}/contact#webpage`, url: `${COMPANY.siteUrl}/contact`, name: 'Contact ZERO & ONE', description: 'Contact ZERO & ONE Tech Solution Private Limited.', isPartOf: { '@id': `${COMPANY.siteUrl}/#website` }, about: { '@id': `${COMPANY.siteUrl}/#organization` } },
    breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }]),
  ];

  const emailChannels = [
    { label: 'General Contact', email: settings.contactEmail },
    { label: 'Media & Press', email: settings.pressEmail },
    { label: 'Careers', email: settings.careersEmail },
  ].filter((channel): channel is { label: string; email: string } =>
    Boolean(channel.email),
  );

  return (
    <div className="bg-midnight text-ivory" data-page-identity="connection">
      <JsonLd data={jsonLd} />

      <EditorialHero
        identity="connection"
        compact
        kicker="The Connection"
        title="Contact — Connect with ZERO & ONE."
        deck="For corporate enquiries, product information, research collaboration, strategic partnerships, and media contacts."
        indexLabel="Institutional Desk"
        backdropImage="/images/global-horizon.jpg"
        backdropOpacity={0.2}
        atmosphere={{ intensity: 'subtle', geometry: null }}
        decor={
          <SignalWave className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[200px] w-full opacity-50 lg:block" />
        }
        meta={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/50">
            <span className="text-teal">Institutional Communications</span>
            <span aria-hidden="true" className="hidden h-3 w-px bg-gold/30 sm:block" />
            <span>ZERO &amp; ONE TECH SOLUTION PRIVATE LIMITED</span>
          </div>
        }
      />

      <SectionTransition tone="teal" />

      <EditorialPageSection>
        <EditorialSectionHeader
          index="01"
          kicker="Enquiries"
          title="Submit an Enquiry."
          description="All submissions are secured and reviewed by our institutional team. We acknowledge every serious enquiry."
        />

        <StaggerGroup staggerDelay={0.06} className="mt-10 space-y-5">
          <StaggerItem>
            <EditorialRow
              index="01 / 01"
              eyebrow="Enquiry Form"
              title="Institutional Enquiry."
              titleAs="h2"
              align="start"
              aside={
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold/80">
                  Institutional Desk
                </span>
              }
            >
              <ContactForm />
            </EditorialRow>
          </StaggerItem>
        </StaggerGroup>

        <EditorialSectionHeader
          index="02"
          kicker="Direct Channels"
          title="Institutional Contacts."
          description="Reach the appropriate ZERO & ONE desk directly."
          className="mt-14"
        />

        <StaggerGroup staggerDelay={0.06} className="mt-10 space-y-5">
          {emailChannels.map((channel, index) => (
            <StaggerItem key={channel.label}>
              <EditorialRow
                index={`${String(index + 1).padStart(2, '0')} / ${String(
                  emailChannels.length,
                ).padStart(2, '0')}`}
                eyebrow={channel.label}
                title={
                  <a
                    href={`mailto:${channel.email}`}
                    className="break-all transition-colors hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
                  >
                    {channel.email}
                  </a>
                }
                titleClassName="mt-4 break-all font-display text-2xl font-normal leading-tight tracking-[-0.02em] text-ivory transition-colors group-hover:text-champagne sm:text-3xl"
                aside={
                  <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-champagne">
                    <Mail className="h-4 w-4" />
                    Email
                  </span>
                }
              />
            </StaggerItem>
          ))}

          {settings.headquartersLabel && (
            <StaggerItem>
              <EditorialRow
                index={`${String(emailChannels.length + 1).padStart(2, '0')} / ${String(
                  emailChannels.length + 1,
                ).padStart(2, '0')}`}
                eyebrow="Operations"
                title={settings.headquartersLabel}
                titleClassName="mt-4 font-display text-2xl font-normal leading-tight tracking-[-0.02em] text-ivory sm:text-3xl"
                aside={
                  <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-teal">
                    <Globe2 className="h-4 w-4" />
                    Operations
                  </span>
                }
              />
            </StaggerItem>
          )}

          {settings.socialLinks && settings.socialLinks.length > 0 && (
            <StaggerItem>
              <EditorialRow
                index="—"
                eyebrow="Follow ZERO & ONE"
                title="Official Social Channels."
                titleAs="h2"
                description="Follow the verified ZERO & ONE institutional channels."
                aside={
                  <div className="flex flex-wrap gap-3">
                    {settings.socialLinks.map((s) => (
                      <a
                        key={s.platform}
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={s.label || s.platform}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gold/30 text-muted transition-all duration-300 hover:-translate-y-0.5 hover:border-champagne hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-midnight"
                      >
                        {s.platform === 'linkedin' && <Linkedin className="h-4 w-4" />}
                        {s.platform === 'youtube' && <Youtube className="h-4 w-4" />}
                        {s.platform === 'x' && (
                          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M18.244 2.25h3.055l-6.67 7.62 7.845 10.37H16.12l-4.69-6.14-5.36 6.14H3.02l7.13-8.15L2.607 2.25h6.415l4.24 5.61 4.982-5.61zm-1.07 16.09h1.69L8.91 4.01H7.09l10.084 14.33z" />
                          </svg>
                        )}
                      </a>
                    ))}
                  </div>
                }
              />
            </StaggerItem>
          )}
        </StaggerGroup>

        <EditorialPageFooter
          note="All submissions are stored securely and reviewed by the ZERO & ONE institutional desk."
          links={[
            { label: 'About', href: '/about' },
            { label: 'Careers', href: '/careers' },
            { label: 'Legal', href: '/privacy-policy' },
          ]}
        />
      </EditorialPageSection>
    </div>
  );
}
