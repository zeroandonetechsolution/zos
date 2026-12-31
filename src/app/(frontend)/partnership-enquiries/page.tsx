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
  const title = withBrandTitle('Partnership Enquiries | ZERO & ONE');
  const description =
    'Partnership enquiries for ZERO & ONE: strategic partnership discussions, collaboration opportunities, and institutional relationships.';
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: '/partnership-enquiries' },
    openGraph: {
      title,
      description,
      url: canonicalPath('/partnership-enquiries'),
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

export default async function PartnershipEnquiriesPage() {
  const settings = await getSiteSettings();
  const canonical = canonicalPath('/partnership-enquiries');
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
            name: 'Partnership Enquiries | ZERO & ONE',
            description:
              'Partnership enquiries for ZERO & ONE: strategic partnership discussions, collaboration opportunities, and institutional relationships.',
            isPartOf: { '@id': `${COMPANY.siteUrl}/#website` },
            about: { '@id': `${COMPANY.siteUrl}/#organization` },
          },
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Connect', path: '/contact' },
            { name: 'Partnership Enquiries', path: canonical },
          ]),
        ]}
      />
      <div className="bg-midnight text-ivory">
        <EditorialHero
          identity="origin"
          compact
          kicker="CONNECT / PARTNERSHIP ENQUIRIES"
          title="Partnership Enquiries."
          deck="Strategic partnership discussions, collaboration opportunities, and institutional relationships."
          indexLabel="Partnership Enquiries"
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
            kicker="Partnership Enquiries"
            title="Strategic Partnership Conversations."
            description={
              <>
                Reach the ZERO & ONE institutional desk for strategic partnership discussions and collaboration opportunities. No partnerships are currently active or confirmed; all prospective relationships are presented as future objectives only.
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
                <ContactForm defaultEnquiryType="partnership" />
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
            note="No partnerships are currently active or confirmed. All prospective relationships are presented as future objectives only."
            links={[
              { label: 'Contact', href: '/contact' },
              { label: 'Business Enquiries', href: '/business-enquiries' },
              { label: 'Careers', href: '/careers' },
              { label: 'Privacy Policy', href: '/privacy-policy' },
            ]}
          />
        </EditorialPageSection>
      </div>
    </>
  );
}
