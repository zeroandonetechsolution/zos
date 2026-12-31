/**
 * Central SEO / brand identity constants for ZERO & ONE.
 * Keep factual: do not invent personal bios, qualifications, achievements, or photos.
 */

/**
 * Verified canonical public origin. Search Console requires every sitemap
 * <loc> to share this host; the apex host is normalized to the preferred www
 * origin. Keep this as the production fallback so stale preview/legacy Vercel
 * values cannot leak into sitemap, robots, canonical, Open Graph or JSON-LD.
 */
export const CANONICAL_SITE_URL = 'https://www.zeroandonetechsolution.com';

const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

/**
 * Resolve the effective public origin.
 *
 * - Local hosts are preserved for local development (`http://localhost:3000`).
 * - The official apex/www hosts normalize to CANONICAL_SITE_URL.
 * - Any other configured host (legacy `*.vercel.app` preview aliases, trailing
 *   paths, invalid values) falls back to CANONICAL_SITE_URL so production SEO
 *   output never advertises a non-canonical origin.
 */
export function resolveSiteUrl(raw: string | undefined | null): string {
  if (!raw) return CANONICAL_SITE_URL;
  let parsed: URL;
  try {
    parsed = new URL(raw.trim());
  } catch {
    return CANONICAL_SITE_URL;
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return CANONICAL_SITE_URL;
  }
  const hostname = parsed.hostname.toLowerCase();
  if (LOCAL_HOSTNAMES.has(hostname)) {
    return parsed.origin;
  }
  if (hostname === 'zeroandonetechsolution.com' || hostname === 'www.zeroandonetechsolution.com') {
    return CANONICAL_SITE_URL;
  }
  return CANONICAL_SITE_URL;
}

export const SITE_URL = resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);

export const COMPANY = {
  brandName: 'ZERO & ONE',
  brandNameAlt: 'ZERO AND ONE',
  legalName: 'Zero & One Tech Solution Pvt., Ltd.',
  slogan: 'Build From Zero, Powered By Innovation.',
  siteUrl: SITE_URL,
  // Positioning (factual to website claims)
  identity: 'Independent Multi-Product Technology Company',
  description:
    'ZERO & ONE is an independent multi-product technology company developing software, applications, AI products, LLM solutions, automation systems, and digital platforms.',
  defaultTitle: 'ZERO & ONE | Independent Multi-Product Technology Company',
  titleTemplate: '%s | ZERO & ONE',
  defaultDescription:
    'Zero & One Tech Solution Pvt., Ltd. is an independent multi-product technology company developing software, applications, AI, LLM, and automation products.',
  contactEmail: 'info@zeroandonetechsolution.com',
  contactPhone: '+91 9514518197',
  socialProfiles: [
    'https://www.instagram.com/zos_itwing/',
    'https://www.youtube.com/@zos_itwing',
    'https://x.com/zos_itwing',
  ],
  keywords: [
    'ZERO & ONE',
    'ZERO AND ONE',
    'Zero & One Tech Solution Pvt., Ltd.',
    'Independent Multi-Product Technology Company',
    'Software Product Development',
    'AI Products',
    'LLM Solutions',
    'Intelligent Automation',
  ],
  locale: 'en_IN',
  twitterHandle: undefined as string | undefined, // set when official handle exists
} as const;

export type LeaderRole =
  | 'Founder & CEO'
  | 'President & Managing Director'
  | 'Executive Director'
  | 'Non-Executive Director & Chief Strategy Officer'
  | 'Chief Technology Officer'
  | 'Chief Operating Officer';

export interface Leader {
  name: string;
  role: LeaderRole;
  roleLong: string; // founder-provided designation
  organization: string;
  additionalRole?: string;
  proposedRole?: boolean;
  governanceNote?: string;
}

export const LEADERS: Leader[] = [
  {
    name: 'Jegatheeshwar S',
    role: 'Founder & CEO',
    additionalRole: 'Chairman of the Board of Directors',
    roleLong: 'Founder & CEO of Zero & One Tech Solution Pvt., Ltd.; founder-provided Chairman of the Board of Directors',
    organization: COMPANY.legalName,
    governanceNote: 'Founder-provided role; directorship status has not been independently verified against statutory records.',
  },
  {
    name: 'Angel Rubi',
    role: 'President & Managing Director',
    roleLong: 'President & Managing Director of Zero & One Tech Solution Pvt., Ltd. (founder-provided role)',
    organization: COMPANY.legalName,
    governanceNote: 'Founder-provided role; directorship status has not been independently verified against statutory records.',
  },
  {
    name: 'Thanunathan',
    role: 'Executive Director',
    roleLong: 'Executive Director of Zero & One Tech Solution Pvt., Ltd. (founder-provided role)',
    organization: COMPANY.legalName,
    governanceNote: 'Founder-provided role; directorship status has not been independently verified against statutory records.',
  },
  {
    name: 'Mani Bharathi',
    role: 'Non-Executive Director & Chief Strategy Officer',
    roleLong: 'Non-Executive Director & Chief Strategy Officer of Zero & One Tech Solution Pvt., Ltd. (founder-provided role)',
    organization: COMPANY.legalName,
    governanceNote: 'Founder-provided role; directorship status has not been independently verified against statutory records.',
  },
  {
    name: 'Jai Surya',
    role: 'Chief Technology Officer',
    additionalRole: 'Proposed Independent Director',
    proposedRole: true,
    roleLong: 'Chief Technology Officer of Zero & One Tech Solution Pvt., Ltd.; proposed Independent Director (not a confirmed legal appointment)',
    organization: COMPANY.legalName,
    governanceNote: 'Proposed board role only; not a confirmed legal appointment.',
  },
  {
    name: 'Sham Prathick',
    role: 'Chief Operating Officer',
    additionalRole: 'Vice Chairman',
    roleLong: 'Chief Operating Officer and Vice Chairman of Zero & One Tech Solution Pvt., Ltd. (founder-provided roles)',
    organization: COMPANY.legalName,
    governanceNote: 'Founder-provided role; board designation has not been independently verified against statutory records.',
  },
];

export function absoluteUrl(path: string = '/'): string {
  const raw = (path || '/').trim();
  if (/^https?:\/\//i.test(raw)) {
    try {
      const parsed = new URL(raw);
      const hostname = parsed.hostname.toLowerCase();
      const isSiteHost =
        hostname === 'zeroandonetechsolution.com' ||
        hostname === 'www.zeroandonetechsolution.com' ||
        hostname.endsWith('.vercel.app');
      if (isSiteHost) {
        const pathname = parsed.pathname || '/';
        return `${SITE_URL}${pathname}${parsed.search}${parsed.hash}`;
      }
    } catch {
      // Fall through and return the raw value for caller-side handling.
    }
    return raw;
  }
  return `${SITE_URL}${raw.startsWith('/') ? raw : `/${raw}`}`;
}

/**
 * Normalize a configured canonical value to a same-origin path. Absolute URLs
 * on the official apex/www hosts or legacy preview hosts (including
 * `*.vercel.app`) are reduced to their pathname/query so Next metadata resolves
 * them against the canonical metadataBase. External absolute URLs are kept as
 * provided; empty or malformed values fall back to the route path.
 */
export function canonicalPath(
  raw: string | undefined | null,
  fallback: string = '/',
): string {
  const value = (raw || '').trim();
  if (!value) return fallback;
  let path = value;
  if (/^https?:\/\//i.test(value)) {
    try {
      const parsed = new URL(value);
      const hostname = parsed.hostname.toLowerCase();
      const isSiteHost =
        hostname === 'zeroandonetechsolution.com' ||
        hostname === 'www.zeroandonetechsolution.com' ||
        hostname.endsWith('.vercel.app');
      if (!isSiteHost) return value;
      path = `${parsed.pathname || '/'}${parsed.search}`;
    } catch {
      return fallback;
    }
  }
  if (!path.startsWith('/')) path = `/${path}`;
  const queryIndex = path.indexOf('?');
  const base = queryIndex >= 0 ? path.slice(0, queryIndex) : path;
  const query = queryIndex >= 0 ? path.slice(queryIndex) : '';
  const normalizedBase = base.length > 1 ? base.replace(/\/+$/, '') : base;
  return `${normalizedBase}${query}`;
}

/** Ensure a metadata title carries the brand exactly once. */
export function withBrandTitle(title: string): string {
  const trimmed = title.trim();
  if (!trimmed) return COMPANY.defaultTitle;
  return /\bZERO\s*&\s*ONE\b/i.test(trimmed) ? trimmed : `${trimmed} | ZERO & ONE`;
}

const ALLOWED_EMPLOYMENT_TYPES = new Set([
  'FULL_TIME',
  'PART_TIME',
  'CONTRACTOR',
  'TEMPORARY',
  'INTERN',
  'VOLUNTEER',
  'PER_DIEM',
  'OTHER',
]);

/** Convert content employment types (e.g. `full_time`) to schema.org enum values. */
export function normalizeEmploymentType(raw?: string): string | undefined {
  if (!raw) return undefined;
  const normalized = raw.trim().toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  return normalized && ALLOWED_EMPLOYMENT_TYPES.has(normalized) ? normalized : undefined;
}

export interface JobPostingInput {
  title: string;
  description: string;
  urlPath: string;
  employmentType?: string;
  datePosted?: string;
  dateModified?: string;
  location?: string;
}

/**
 * Schema.org JobPosting for an open role. Only publishes factual fields from
 * the content record; no street address, salary, or verification claims are
 * invented when the source record does not provide them.
 */
export function jobPostingJsonLd(input: JobPostingInput) {
  const url = absoluteUrl(input.urlPath);
  const datePosted =
    input.datePosted && !Number.isNaN(new Date(input.datePosted).getTime())
      ? input.datePosted
      : undefined;
  const dateModified =
    input.dateModified && !Number.isNaN(new Date(input.dateModified).getTime())
      ? input.dateModified
      : undefined;
  const employmentType = normalizeEmploymentType(input.employmentType);

  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: input.title,
    description: input.description,
    ...(datePosted ? { datePosted } : {}),
    ...(dateModified ? { dateModified } : {}),
    ...(employmentType ? { employmentType } : {}),
    hiringOrganization: {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: COMPANY.legalName,
      url: SITE_URL,
    },
    ...(input.location
      ? {
          jobLocation: {
            '@type': 'Place',
            name: input.location,
          },
        }
      : {}),
    url,
    mainEntityOfPage: url,
  };
}

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: COMPANY.legalName,
    alternateName: [COMPANY.brandName, COMPANY.brandNameAlt, 'ZERO & ONE Tech Solution'],
    url: SITE_URL,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/brand/logo-mark.png`,
    },
    image: `${SITE_URL}/brand/logo-mark.png`,
    description: COMPANY.description,
    slogan: COMPANY.slogan,
    email: COMPANY.contactEmail,
    telephone: COMPANY.contactPhone,
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'corporate enquiries',
        email: COMPANY.contactEmail,
        telephone: COMPANY.contactPhone,
        url: `${SITE_URL}/contact`,
        availableLanguage: ['English'],
      },
    ],
    sameAs: [...COMPANY.socialProfiles],
    // No physical office, location, or legal registration detail is invented.
    knowsAbout: [
      'Software Development',
      'Applications',
      'AI Products',
      'LLM Solutions',
      'Automation Systems',
      'Digital Platforms',
      'Technology Research and Development',
    ],
    founder: {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person-jegatheeshwar`,
      name: 'Jegatheeshwar S',
      jobTitle: 'Founder & CEO',
      description: 'Founder & CEO of Zero & One Tech Solution Pvt., Ltd.; founder-provided Chairman of the Board of Directors (not independently verified against statutory records).',
      worksFor: { '@id': `${SITE_URL}/#organization` },
    },
    employee: [
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#person-angel-rubi`,
        name: 'Angel Rubi',
        jobTitle: 'President & Managing Director',
        description: 'Founder-provided leadership role; not independently verified against statutory records.',
        worksFor: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#person-thanunathan`,
        name: 'Thanunathan',
        jobTitle: 'Executive Director',
        description: 'Founder-provided leadership role; not independently verified against statutory records.',
        worksFor: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#person-mani-bharathi`,
        name: 'Mani Bharathi',
        jobTitle: 'Non-Executive Director & Chief Strategy Officer',
        description: 'Founder-provided leadership role; not independently verified against statutory records.',
        worksFor: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#person-jai-surya`,
        name: 'Jai Surya',
        jobTitle: 'Chief Technology Officer',
        description: 'Founder-provided CTO role; proposed Independent Director, not a confirmed legal appointment.',
        worksFor: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#person-sham-prathick`,
        name: 'Sham Prathick',
        jobTitle: 'Chief Operating Officer',
        description: 'Founder-provided COO and Vice Chairman role; not independently verified against statutory records.',
        worksFor: { '@id': `${SITE_URL}/#organization` },
      },
    ],
    member: [
      { '@id': `${SITE_URL}/#person-jegatheeshwar` },
      { '@id': `${SITE_URL}/#person-angel-rubi` },
      { '@id': `${SITE_URL}/#person-thanunathan` },
      { '@id': `${SITE_URL}/#person-mani-bharathi` },
      { '@id': `${SITE_URL}/#person-jai-surya` },
      { '@id': `${SITE_URL}/#person-sham-prathick` },
    ],
  };
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: COMPANY.brandName,
    alternateName: COMPANY.legalName,
    url: SITE_URL,
    description: COMPANY.defaultDescription,
    publisher: { '@id': `${SITE_URL}/#organization` },
    inLanguage: 'en',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/insights?search={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function leadershipPersonJsonLd() {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      '@id': `${SITE_URL}/#person-jegatheeshwar`,
      name: 'Jegatheeshwar S',
      jobTitle: 'Founder & CEO',
      description: 'Jegatheeshwar S is the Founder & CEO of Zero & One Tech Solution Pvt., Ltd. and is identified by the founder as Chairman of the Board of Directors (founder-provided role; not independently verified against statutory records).',
      image: absoluteUrl('/images/leadership/jegatheeshwar.jpg'),
      worksFor: { '@id': `${SITE_URL}/#organization` },
      memberOf: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      '@id': `${SITE_URL}/#person-angel-rubi`,
      name: 'Angel Rubi',
      jobTitle: 'President & Managing Director',
      description: 'Angel Rubi is the President & Managing Director of Zero & One Tech Solution Pvt., Ltd. (founder-provided role; not independently verified against statutory records).',
      image: absoluteUrl('/images/leadership/angel-rubi.jpg'),
      worksFor: { '@id': `${SITE_URL}/#organization` },
      memberOf: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      '@id': `${SITE_URL}/#person-thanunathan`,
      name: 'Thanunathan',
      jobTitle: 'Executive Director',
      description: 'Thanunathan is the Executive Director of Zero & One Tech Solution Pvt., Ltd. (founder-provided role; not independently verified against statutory records).',
      worksFor: { '@id': `${SITE_URL}/#organization` },
      memberOf: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      '@id': `${SITE_URL}/#person-mani-bharathi`,
      name: 'Mani Bharathi',
      jobTitle: 'Non-Executive Director & Chief Strategy Officer',
      description: 'Mani Bharathi is the Non-Executive Director & Chief Strategy Officer of Zero & One Tech Solution Pvt., Ltd. (founder-provided role; not independently verified against statutory records).',
      worksFor: { '@id': `${SITE_URL}/#organization` },
      memberOf: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      '@id': `${SITE_URL}/#person-jai-surya`,
      name: 'Jai Surya',
      jobTitle: 'Chief Technology Officer',
      description: 'Jai Surya is the Chief Technology Officer of Zero & One Tech Solution Pvt., Ltd. His Independent Director role is proposed and is not a confirmed legal appointment.',
      worksFor: { '@id': `${SITE_URL}/#organization` },
      memberOf: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      '@id': `${SITE_URL}/#person-sham-prathick`,
      name: 'Sham Prathick',
      jobTitle: 'Chief Operating Officer',
      description: 'Sham Prathick is the Chief Operating Officer of Zero & One Tech Solution Pvt., Ltd. and is identified by the founder as Vice Chairman (founder-provided role; not independently verified against statutory records).',
      worksFor: { '@id': `${SITE_URL}/#organization` },
      memberOf: { '@id': `${SITE_URL}/#organization` },
    },
  ];
}

export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
