import type { Metadata } from 'next';
import { Mail, Globe2, Linkedin, Youtube } from 'lucide-react';
import { getSiteSettings } from '@/lib/site-content';
import { ContactForm } from '@/components/contact/ContactForm';
import { FadeReveal } from '@/components/motion/CinematicReveal';
import { PageAtmosphere } from '@/components/atmosphere/PageAtmosphere';
import { SignalWave } from '@/components/brand/SignalWave';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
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
  return (
    <div className="bg-midnight text-ivory" data-page-identity="connection">
      <JsonLd data={jsonLd} />
      <section className="relative overflow-hidden border-b border-gold/25 py-20">
        <PageAtmosphere identity="connection" intensity="subtle" geometry={null} />
        <div className="absolute inset-0">
          <img src="/images/global-horizon.jpg" alt="" className="h-full w-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-b from-midnight/80 via-midnight/90 to-midnight" />
        </div>
        <SignalWave className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[200px] w-full opacity-60 lg:block" />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-8">
          <FadeReveal className="max-w-3xl">
            <div className="kicker-line">The Connection</div>
            <h1 className="mt-5 font-display text-4xl sm:text-6xl text-ivory" aria-label="Contact ZERO &amp; ONE">
              Contact — Connect with ZERO &amp; ONE.
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-ivory/80">
              For corporate enquiries, product information, research collaboration, strategic partnerships, and media contacts.
            </p>
          </FadeReveal>
        </div>
      </section>

      <SectionTransition tone="teal" />

      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Contact Form */}
          <div className="lg:col-span-8">
            <div className="mb-8">
              <h2 className="font-heading text-2xl text-champagne">Submit an Enquiry</h2>
              <p className="mt-2 text-sm text-muted">
                All submissions are secured and reviewed by our institutional team. We acknowledge every serious enquiry.
              </p>
            </div>
            <ContactForm />
          </div>

          {/* Contact Details Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            {settings.contactEmail && (
              <FadeReveal>
                <div className="glass-panel rounded-lg p-6">
                  <div className="font-mono text-xs uppercase tracking-[0.2em] text-gold">General Contact</div>
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="mt-3 inline-flex items-center gap-2 text-sm text-champagne transition-colors hover:text-ivory hover:underline"
                  >
                    <Mail className="h-4 w-4" />
                    {settings.contactEmail}
                  </a>
                </div>
              </FadeReveal>
            )}

            {settings.pressEmail && (
              <FadeReveal delay={0.05}>
                <div className="glass-panel rounded-lg p-6">
                  <div className="font-mono text-xs uppercase tracking-[0.2em] text-gold">Media &amp; Press</div>
                  <a
                    href={`mailto:${settings.pressEmail}`}
                    className="mt-3 inline-flex items-center gap-2 text-sm text-champagne transition-colors hover:text-ivory hover:underline"
                  >
                    <Mail className="h-4 w-4" />
                    {settings.pressEmail}
                  </a>
                </div>
              </FadeReveal>
            )}

            {settings.careersEmail && (
              <FadeReveal delay={0.1}>
                <div className="glass-panel rounded-lg p-6">
                  <div className="font-mono text-xs uppercase tracking-[0.2em] text-gold">Careers</div>
                  <a
                    href={`mailto:${settings.careersEmail}`}
                    className="mt-3 inline-flex items-center gap-2 text-sm text-champagne transition-colors hover:text-ivory hover:underline"
                  >
                    <Mail className="h-4 w-4" />
                    {settings.careersEmail}
                  </a>
                </div>
              </FadeReveal>
            )}

            {settings.headquartersLabel && (
              <FadeReveal delay={0.15}>
                <div className="glass-panel rounded-lg p-6">
                  <div className="font-mono text-xs uppercase tracking-[0.2em] text-gold">Operations</div>
                  <div className="mt-3 inline-flex items-center gap-2 text-sm text-ivory/80">
                    <Globe2 className="h-4 w-4 text-teal" />
                    {settings.headquartersLabel}
                  </div>
                </div>
              </FadeReveal>
            )}

            {settings.socialLinks && settings.socialLinks.length > 0 && (
              <FadeReveal delay={0.2}>
                <div className="glass-panel rounded-lg p-6">
                  <div className="font-mono text-xs uppercase tracking-[0.2em] text-gold">Follow ZERO &amp; ONE</div>
                  <div className="mt-4 flex flex-wrap gap-3">
                    {settings.socialLinks.map((s) => (
                      <a
                        key={s.platform}
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={s.label || s.platform}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gold/30 text-muted transition-all duration-300 hover:-translate-y-0.5 hover:border-champagne hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
                      >
                        {s.platform === 'linkedin' && <Linkedin className="h-4 w-4" />}
                        {s.platform === 'youtube' && <Youtube className="h-4 w-4" />}
                        {s.platform === 'x' && (
                          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.253 5.622 5.911-5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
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
