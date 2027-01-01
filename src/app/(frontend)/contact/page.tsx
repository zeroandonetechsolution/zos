import type { Metadata } from 'next';
import { Mail, Phone, Building2 } from 'lucide-react';
import { getSiteSettings } from '@/lib/site-content';
import { ContactForm } from '@/components/contact/ContactForm';
import { SocialLinks } from '@/components/layout/SocialLinks';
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
  title: { absolute: 'Contact ZERO & ONE | Multi-Product Technology Company' },
  description:
    'Contact ZERO & ONE for corporate, product, research, media, and general enquiries.',
  alternates: { canonical: '/contact' },
  openGraph: {
    title: 'Contact ZERO & ONE | Multi-Product Technology Company',
    description:
      'Contact ZERO & ONE for corporate, product, research, media, and general enquiries.',
    url: '/contact',
    type: 'website',
    images: [{ url: '/brand/logo-mark.png', alt: 'ZERO & ONE' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact ZERO & ONE | Multi-Product Technology Company',
    description:
      'Contact ZERO & ONE for corporate, product, research, media, and general enquiries.',
    images: ['/brand/logo-mark.png'],
  },
};

export default async function ContactPage() {
  const settings = await getSiteSettings();

  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'ContactPage', '@id': `${COMPANY.siteUrl}/contact#webpage`, url: `${COMPANY.siteUrl}/contact`, name: 'Contact ZERO & ONE', description: 'Contact ZERO & ONE for corporate, product, research, media, and general enquiries.', isPartOf: { '@id': `${COMPANY.siteUrl}/#website` }, about: { '@id': `${COMPANY.siteUrl}/#organization` } },
    breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }]),
  ];

  const emailChannels = [
    { label: 'General Contact', email: settings.contactEmail },
    { label: 'Media & Press', email: settings.pressEmail },
    { label: 'Careers', email: settings.careersEmail },
  ].filter((channel): channel is { label: string; email: string } =>
    Boolean(channel.email),
  );

  const phoneChannel = settings.contactPhone
    ? {
        label: 'Phone',
        value: settings.contactPhone,
        href: `tel:${settings.contactPhone.replace(/[^\d+]/g, '')}`,
      }
    : null;

  const directChannels = [
    ...emailChannels.map((channel) => ({
      key: `email-${channel.label}`,
      eyebrow: channel.label,
      value: channel.email,
      href: `mailto:${channel.email}`,
      actionLabel: 'Email',
      icon: <Mail className="h-4 w-4" aria-hidden="true" />,
      toneClass: 'text-champagne',
    })),
    ...(phoneChannel
      ? [
          {
            key: 'phone',
            eyebrow: phoneChannel.label,
            value: phoneChannel.value,
            href: phoneChannel.href,
            actionLabel: 'Call',
            icon: <Phone className="h-4 w-4" aria-hidden="true" />,
            toneClass: 'text-teal',
          },
        ]
      : []),
  ];

  return (
    <div className="bg-midnight text-ivory" data-page-identity="connection">
      <JsonLd data={jsonLd} />

      <EditorialHero
        identity="connection"
        compact
        kicker="The Connection"
        title="Contact — Connect with ZERO & ONE."
        deck="For corporate enquiries, product direction information, research questions, media contacts, and general correspondence."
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
            <span>ZERO &amp; ONE</span>
          </div>
        }
      />

      <SectionTransition tone="teal" />

      <EditorialPageSection>
        <EditorialSectionHeader
          index="01"
          kicker="Enquiries"
          title="Submit an Enquiry."
          description="Submissions are reviewed by the ZERO & ONE team. Do not include sensitive personal or financial information."
        />

        <StaggerGroup staggerDelay={0.06} className="mt-10 space-y-5">
          <StaggerItem>
            <EditorialRow
              index="01 / 01"
              eyebrow="Enquiry Form"
              title="Institutional Enquiry."
              titleAs="h2"
              align="start"
              visual={{
                src: '/images/contact/institutional-connection.jpg',
                alt: 'Antique-gold armillary signal sphere on a brass pedestal inside a star-filled observatory arch.',
              }}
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
          {directChannels.map((channel, index) => (
            <StaggerItem key={channel.key}>
              <EditorialRow
                index={`${String(index + 1).padStart(2, '0')} / ${String(
                  directChannels.length,
                ).padStart(2, '0')}`}
                eyebrow={channel.eyebrow}
                title={
                  <a
                    href={channel.href}
                    className="break-all transition-colors hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
                  >
                    {channel.value}
                  </a>
                }
                titleClassName="mt-4 break-all font-display text-2xl font-normal leading-tight tracking-[-0.02em] text-ivory transition-colors group-hover:text-champagne sm:text-3xl"
                aside={
                  <span
                    className={`inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] ${channel.toneClass}`}
                  >
                    {channel.icon}
                    {channel.actionLabel}
                  </span>
                }
              />
            </StaggerItem>
          ))}

          {settings.headquartersLabel && (
            <StaggerItem>
              <EditorialRow
                index={`${String(directChannels.length + 1).padStart(2, '0')} / ${String(
                  directChannels.length + 1,
                ).padStart(2, '0')}`}
                eyebrow="Company"
                title={settings.headquartersLabel}
                titleClassName="mt-4 font-display text-2xl font-normal leading-tight tracking-[-0.02em] text-ivory sm:text-3xl"
                aside={
                  <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-teal">
                    <Building2 className="h-4 w-4" />
                    Identity
                  </span>
                }
              />
            </StaggerItem>
          )}

          {settings.socialLinks && settings.socialLinks.length > 0 && (
            <StaggerItem>
              <EditorialRow
                index="—"
                eyebrow="Connect Online"
                title="Social Channels."
                titleAs="h2"
                description="Connect with ZERO & ONE on social platforms."
                aside={<SocialLinks links={settings.socialLinks} />}
              />
            </StaggerItem>
          )}
        </StaggerGroup>

        <EditorialPageFooter
          note="Submissions are reviewed by the ZERO & ONE institutional desk. Please avoid sharing sensitive information."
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
