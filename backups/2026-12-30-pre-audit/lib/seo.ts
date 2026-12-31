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
  identity: 'Global Product-Based Technology Company',
  description:
    'ZERO & ONE is a global product-based technology company developing software products, AI products, LLM solutions, technology platforms, and intelligent automation systems.',
  defaultTitle: 'ZERO & ONE | Product-Based Technology Company',
  titleTemplate: '%s | ZERO & ONE',
  defaultDescription:
    'Zero & One Tech Solution Pvt., Ltd. is a product-based technology company building software products, AI, LLM solutions, and automation systems.',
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
    'Product-Based Technology Company',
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
  | 'Managing Director'
  | 'Chief Technical Officer'
  | 'Chief Operating Officer'
  | 'Director';

export interface Leader {
  name: string;
  role: LeaderRole;
  roleLong: string; // exact official designation as requested
  organization: string;
}

export const LEADERS: Leader[] = [
  {
    name: 'Jegatheeshwar',
    role: 'Founder & CEO',
    roleLong: 'Founder & CEO of Zero & One Tech Solution Pvt., Ltd.',
    organization: COMPANY.legalName,
  },
  {
    name: 'Angel Rubi',
    role: 'Managing Director',
    roleLong: 'Managing Director (MD) of Zero & One Tech Solution Pvt., Ltd.',
    organization: COMPANY.legalName,
  },
  {
    name: 'Jai Surya',
    role: 'Chief Technical Officer',
    roleLong: 'Chief Technical Officer (CTO) of Zero & One Tech Solution Pvt., Ltd.',
    organization: COMPANY.legalName,
  },
  {
    name: 'Sham Prathik',
    role: 'Chief Operating Officer',
    roleLong: 'Chief Operating Officer (COO) of Zero & One Tech Solution Pvt., Ltd.',
    organization: COMPANY.legalName,
  },
  {
    name: 'Thanunathan',
    role: 'Director',
    roleLong: 'Director of Zero & One Tech Solution Pvt., Ltd.',
    organization: COMPANY.legalName,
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
    // No physical office/location invented. Global product-based positioning is expressed in description/knowsAbout.
    knowsAbout: [
      'Software Product Development',
      'Artificial Intelligence Products',
      'AI-Powered Applications',
      'Large Language Model Solutions',
      'Technology Platforms',
      'Intelligent Automation',
      'Enterprise Software Products',
      'Digital Innovation',
    ],
    founder: {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person-jegatheeshwar`,
      name: 'Jegatheeshwar',
      jobTitle: 'Founder & CEO',
      worksFor: { '@id': `${SITE_URL}/#organization` },
    },
    employee: [
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#person-angel-rubi`,
        name: 'Angel Rubi',
        jobTitle: 'Managing Director',
        worksFor: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#person-jai-surya`,
        name: 'Jai Surya',
        jobTitle: 'Chief Technical Officer',
        worksFor: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#person-sham-prathik`,
        name: 'Sham Prathik',
        jobTitle: 'Chief Operating Officer',
        worksFor: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#person-thanunathan`,
        name: 'Thanunathan',
        jobTitle: 'Director',
        worksFor: { '@id': `${SITE_URL}/#organization` },
      },
    ],
    member: [
      { '@id': `${SITE_URL}/#person-jegatheeshwar` },
      { '@id': `${SITE_URL}/#person-angel-rubi` },
      { '@id': `${SITE_URL}/#person-jai-surya` },
      { '@id': `${SITE_URL}/#person-sham-prathik` },
      { '@id': `${SITE_URL}/#person-thanunathan` },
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
      name: 'Jegatheeshwar',
      jobTitle: 'Founder & CEO',
      description: 'Jegatheeshwar is the Founder & CEO of Zero & One Tech Solution Pvt., Ltd.',
      image: absoluteUrl('/images/leadership/jegatheeshwar.jpg'),
      worksFor: { '@id': `${SITE_URL}/#organization` },
      memberOf: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      '@id': `${SITE_URL}/#person-angel-rubi`,
      name: 'Angel Rubi',
      jobTitle: 'Managing Director',
      description: 'Angel Rubi is the Managing Director (MD) of Zero & One Tech Solution Pvt., Ltd.',
      image: absoluteUrl('/images/leadership/angel-rubi.jpg'),
      worksFor: { '@id': `${SITE_URL}/#organization` },
      memberOf: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      '@id': `${SITE_URL}/#person-jai-surya`,
      name: 'Jai Surya',
      jobTitle: 'Chief Technical Officer',
      description: 'Jai Surya is the Chief Technical Officer (CTO) of Zero & One Tech Solution Pvt., Ltd.',
      worksFor: { '@id': `${SITE_URL}/#organization` },
      memberOf: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      '@id': `${SITE_URL}/#person-sham-prathik`,
      name: 'Sham Prathik',
      jobTitle: 'Chief Operating Officer',
      description: 'Sham Prathik is the Chief Operating Officer (COO) of Zero & One Tech Solution Pvt., Ltd.',
      worksFor: { '@id': `${SITE_URL}/#organization` },
      memberOf: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      '@id': `${SITE_URL}/#person-thanunathan`,
      name: 'Thanunathan',
      jobTitle: 'Director',
      description: 'Thanunathan is a Director of Zero & One Tech Solution Pvt., Ltd.',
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
