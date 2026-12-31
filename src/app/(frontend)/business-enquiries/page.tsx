import type { Metadata } from 'next';
import { getSiteSettings } from '@/lib/site-content';
import { JsonLd } from '@/components/seo/JsonLd';
import { COMPANY, absoluteUrl, breadcrumbJsonLd, canonicalPath, withBrandTitle } from '@/lib/seo';
import { ContactForm } from '@/components/contact/ContactForm';
import { SocialLinks } from '@/components/layout/SocialLinks';
import { StaggerGroup, StaggerItem } from '@/components/motion/CinematicReveal';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
import {
  EditorialHero,
  EditorialPageFooter,
  EditorialPageSection,
  EditorialRow,
  EditorialSectionHeader,
} from '@/components/content/Editorial';
import { Mail, Phone } from 'lucide-react';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const title = withBrandTitle('Business Enquiries | ZERO & ONE');
  const description =
    'Business enquiries for ZERO & ONE: product partnerships, commercial discussions, and institutional collaboration opportunities.';
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: '/business-enquiries' },
    openGraph: {
      title,
      description,
      url: canonicalPath('/business-enquiries'),
      type: 'website',
      images: [{ url: '/brand/logo-mark.png', alt: 'ZERO & ONE' }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/brand/logo-mark.png'],
    },
  };
}

export default async function BusinessEnquiriesPage() {
  const settings = await getSiteSettings();
  const canonical = canonicalPath('/business-enquiries');
  const pageUrl = absoluteUrl(canonical);
  return (
    <>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            '@id': `${pageUrl}#webpage`,
            url: pageUrl,
            name: 'Business Enquiries | ZERO & ONE',
            description:
              'Business enquiries for ZERO & ONE: product partnerships, commercial discussions, and institutional collaboration opportunities.',
            isPartOf: { '@id': `${COMPANY.siteUrl}/#website` },
            about: { '@id': `${COMPANY.siteUrl}/#organization` },
          },
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Connect', path: '/contact' },
            { name: 'Business Enquiries', path: canonical },
          ]),
        ]}
      />
      <div className="bg-midnight text-ivory">
        <EditorialHero
          identity="origin"
          compact
          kicker="CONNECT / BUSINESS ENQUIRIES"
          title="Business Enquiries."
          deck="Product partnerships, commercial discussions, and institutional collaboration opportunities."
          indexLabel="Business Enquiries"
          atmosphere={{ intensity: 'subtle', geometry: null }}
          meta={
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/50">
              <span className="text-teal">Institutional Desk</span>
              <span aria-hidden="true" className="hidden h-3 w-px bg-gold/30 sm:block" />
              <span>ZERO &amp; ONE</span>
            </div>
          }
        />
        <SectionTransition tone="gold" ornament={false} className="my-0 border-0" />
        <EditorialPageSection>
          <EditorialSectionHeader
            index="01"
            kicker="Business Enquiries"
            title="Commercial & Partnership Conversations."
            description={
              <>
                Reach the ZERO & ONE institutional desk for product partnership discussions, commercial enquiries, and collaboration opportunities. Product initiatives are published with transparent lifecycle labels and are not presented as commercially available.
              </>
            }
          />
          <StaggerGroup staggerDelay={0.06} className="mt-10 space-y-6">
            <StaggerItem>
              <EditorialRow
                index="01 / 02"
                eyebrow="Contact"
                title="Institutional Desk."
                titleAs="h2"
                align="start"
                aside={
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold/80">
                    ZERO &amp; ONE
                  </span>
                }
              >
                <ContactForm defaultEnquiryType="business" />
              </EditorialRow>
            </StaggerItem>
            <StaggerItem>
              <EditorialRow
                index="02 / 02"
                eyebrow="Contact Details"
                title="Reach Us Directly."
                titleAs="h2"
                align="start"
                aside={
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold/80">
                    ZERO &amp; ONE
                  </span>
                }
              >
                <div className="space-y-3 font-mono text-xs text-ivory/80">
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-gold" aria-hidden="true" />
                    <div>
                      <p className="text-ivory">Institutional Email</p>
                      <a
                        href={`mailto:${settings.contactEmail}`}
                        className="text-champagne hover:underline"
                      >
                        {settings.contactEmail}
                      </a>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-gold" aria-hidden="true" />
                    <div>
                      <p className="text-ivory">Phone</p>
                      <a
                        href={`tel:${settings.contactPhone?.replace(/[^\d+]/g, '')}`}
                        className="text-champagne hover:underline"
                      >
                        {settings.contactPhone}
                      </a>
                    </div>
                  </div>
                </div>
                {settings.socialLinks && settings.socialLinks.length > 0 && (
                  <div className="mt-6">
                    <SocialLinks links={settings.socialLinks} size="sm" />
                  </div>
                )}
              </EditorialRow>
            </StaggerItem>
          </StaggerGroup>
          <EditorialPageFooter
            note="All enquiries are handled by the ZERO & ONE institutional desk. Product lifecycle statuses are published on individual product pages."
            links={[
              { label: 'Contact', href: '/contact' },
              { label: 'Partnership Enquiries', href: '/partnership-enquiries' },
              { label: 'Careers', href: '/careers' },
              { label: 'Privacy Policy', href: '/privacy-policy' },
            ]}
          />
        </EditorialPageSection>
      </div>
    </>
  );
}
