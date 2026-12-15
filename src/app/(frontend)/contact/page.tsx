import type { Metadata } from 'next';
import { Mail, Globe2, Linkedin, Youtube } from 'lucide-react';
import { getSiteSettings } from '@/lib/site-content';
import { ContactForm } from '@/components/contact/ContactForm';
import { FadeReveal } from '@/components/motion/CinematicReveal';
import { SignalWave } from '@/components/brand/SignalWave';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
import {
  EditorialHero,
  EditorialMediaPlate,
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
  const sidebarIndex = emailChannels.length + (settings.headquartersLabel ? 1 : 0);

  return (
    <div className="bg-midnight text-ivory" data-page-identity="connection">
      <JsonLd data={jsonLd} />

      <EditorialHero
        identity="connection"
        kicker="The Connection"
        title="Contact — Connect with ZERO & ONE."
        deck="For corporate enquiries, product information, research collaboration, strategic partnerships, and media contacts."
        indexLabel="Institutional Desk"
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
        media={
          <EditorialMediaPlate
            src="/images/global-horizon.jpg"
            alt=""
            priority
            label="Global Horizon"
            index="ZERO & ONE"
            caption="A direct channel to the ZERO & ONE institutional desk."
            aspectClassName="aspect-[16/10] sm:aspect-[16/9] lg:aspect-[4/5]"
            className="min-h-[300px] lg:min-h-[480px]"
          />
        }
      />

      <SectionTransition tone="teal" />

      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 sm:py-20">
        <EditorialSectionHeader
          index="01"
          kicker="Enquiries"
          title="Submit an Enquiry."
          description="All submissions are secured and reviewed by our institutional team. We acknowledge every serious enquiry."
        />

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <FadeReveal className="lg:col-span-8">
            <div className="editorial-surface rounded-lg p-6 sm:p-8 lg:p-10">
              <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-gold/15 pb-5">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                  Enquiry Form
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ivory/35">
                  Institutional Desk
                </span>
              </div>
              <ContactForm />
            </div>
          </FadeReveal>

          <aside className="space-y-5 lg:col-span-4">
            {emailChannels.map((channel, index) => (
              <FadeReveal key={channel.label} delay={index * 0.05}>
                <div className="editorial-surface rounded-lg p-6 sm:p-7">
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                      {channel.label}
                    </div>
                    <span className="font-mono text-[10px] text-ivory/30">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <div aria-hidden="true" className="editorial-rule my-4" />
                  <a
                    href={`mailto:${channel.email}`}
                    className="inline-flex items-center gap-2 break-all text-sm text-champagne transition-colors hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-gold" />
                    {channel.email}
                  </a>
                </div>
              </FadeReveal>
            ))}

            {settings.headquartersLabel && (
              <FadeReveal delay={emailChannels.length * 0.05}>
                <div className="editorial-surface rounded-lg p-6 sm:p-7">
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                      Operations
                    </div>
                    <span className="font-mono text-[10px] text-ivory/30">
                      {String(emailChannels.length + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <div aria-hidden="true" className="editorial-rule my-4" />
                  <div className="inline-flex items-center gap-2 text-sm text-ivory/85">
                    <Globe2 className="h-4 w-4 shrink-0 text-teal" />
                    {settings.headquartersLabel}
                  </div>
                </div>
              </FadeReveal>
            )}

            {settings.socialLinks && settings.socialLinks.length > 0 && (
              <FadeReveal delay={sidebarIndex * 0.05}>
                <div className="editorial-surface rounded-lg p-6 sm:p-7">
                  <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                    Follow ZERO &amp; ONE
                  </div>
                  <div aria-hidden="true" className="editorial-rule my-4" />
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
                </div>
              </FadeReveal>
            )}
          </aside>
        </div>
      </section>
    </div>
  );
}
