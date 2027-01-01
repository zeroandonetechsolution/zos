/**
 * Central SEO / brand identity constants for ZERO & ONE.
 * Keep factual: do not invent personal bios, qualifications, achievements,
 * offices, registrations, or partnerships.
 */

/**
 * Canonical public origin used by canonical tags, sitemap, robots, Open Graph
 * and structured data. Both the apex and www hosts are normalized to this apex
 * origin so stale preview or legacy host values cannot leak into production SEO.
 */
export const CANONICAL_SITE_URL = 'https://zeroandonetechsolution.com';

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
  /** Public-facing brand used in metadata and structured data. */
  legalName: 'ZERO & ONE',
  /** Proposed legal name; subject to founder confirmation. Never asserted as registered. */
  proposedLegalName: 'ZERO & ONE Tech Solution Private Limited',
  slogan: 'Build From Zero, Powered By Innovation.',
  siteUrl: SITE_URL,
  category: 'Multi-Product Technology Company',
  businessModel: 'Product-Based Technology Company',
  identity: 'Multi-Product Technology Company',
  positioning:
    'Emerging multi-product technology company developing software products, AI applications, LLM-based systems, intelligent automation platforms, fintech and other innovative digital products.',
  description:
    'ZERO & ONE is an emerging multi-product technology company developing software products, AI applications, LLM-based systems, intelligent automation platforms, fintech and other innovative digital products.',
  defaultTitle: 'ZERO & ONE | Multi-Product Technology Company',
  titleTemplate: '%s | ZERO & ONE',
  defaultDescription:
    'ZERO & ONE is an emerging multi-product technology company developing software products, AI applications, LLM-based systems, intelligent automation and fintech.',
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
    'Multi-Product Technology Company',
    'Product-Based Technology Company',
    'Software Product Development',
    'AI Applications',
    'Large Language Models',
    'Intelligent Automation',
    'FinTech and Decision Intelligence',
    'MIRACLE LAMP',
    'HUMANITY LINK',
    'ZOS PLANNER & MONITOR',
  ],
  locale: 'en_IN',
  twitterHandle: undefined as string | undefined, // set when official handle exists
} as const;

export type LeaderRole =
  | 'Founder & Chief Executive Officer'
  | 'President & Managing Director'
  | 'Director'
  | 'Chief Strategy Officer & Non-Executive Director'
  | 'Chief Technology Officer'
  | 'Chief Operating Officer';

export interface Leader {
  name: string;
  role: LeaderRole;
  roleLong: string;
  organization: string;
  governanceNote?: string;
}

export const LEADERS: Leader[] = [
  {
    name: 'Jegatheeshwar S',
    role: 'Founder & Chief Executive Officer',
    roleLong: 'Founder & Chief Executive Officer of ZERO & ONE (founder-provided role)',
    organization: COMPANY.brandName,
    governanceNote:
      'Founder-provided executive title. Statutory appointments are separate and have not been independently verified.',
  },
  {
    name: 'Angel Rubi A',
    role: 'President & Managing Director',
    roleLong: 'President & Managing Director of ZERO & ONE (founder-provided role)',
    organization: COMPANY.brandName,
    governanceNote:
      'Founder-provided executive title. Statutory appointments are separate and have not been independently verified.',
  },
  {
    name: 'Thanunadhan K',
    role: 'Director',
    roleLong: 'Director of ZERO & ONE (founder-provided leadership title; not a verified statutory appointment)',
    organization: COMPANY.brandName,
    governanceNote:
      'Founder-provided leadership title. This does not assert a statutory board appointment or directorship verified against corporate records.',
  },
  {
    name: 'Mani Bharathi P',
    role: 'Chief Strategy Officer & Non-Executive Director',
    roleLong: 'Chief Strategy Officer & Non-Executive Director of ZERO & ONE (founder-confirmed role)',
    organization: COMPANY.brandName,
    governanceNote:
      'Founder-confirmed role as Chief Strategy Officer and Non-Executive Director.',
  },
  {
    name: 'Jai Surya S',
    role: 'Chief Technology Officer',
    roleLong: 'Chief Technology Officer of ZERO & ONE (founder-provided role)',
    organization: COMPANY.brandName,
    governanceNote:
      'Founder-provided executive title. Statutory appointments are separate and have not been independently verified.',
  },
  {
    name: 'Sham Prathik T',
    role: 'Chief Operating Officer',
    roleLong: 'Chief Operating Officer of ZERO & ONE (founder-provided role)',
    organization: COMPANY.brandName,
    governanceNote:
      'Founder-provided executive title. Statutory appointments are separate and have not been independently verified.',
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
      name: COMPANY.brandName,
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

const LEADER_DESCRIPTIONS: Record<string, string> = {
  'jegatheeshwar': 'Founder & Chief Executive Officer of ZERO & ONE (founder-provided executive role).',
  'angel-rubi': 'President & Managing Director of ZERO & ONE (founder-provided executive role).',
  'thanunadhan-k': 'Director of ZERO & ONE (founder-provided leadership title; not a verified statutory appointment).',
  'mani-bharathi': 'Chief Strategy Officer & Non-Executive Director of ZERO & ONE (founder-confirmed role).',
  'jai-surya': 'Chief Technology Officer of ZERO & ONE (founder-provided executive role).',
  'sham-prathick': 'Chief Operating Officer of ZERO & ONE (founder-provided executive role).',
};

const LEADER_SLUGS: Record<string, string> = {
  'Jegatheeshwar S': 'jegatheeshwar',
  'Angel Rubi A': 'angel-rubi',
  'Thanunadhan K': 'thanunadhan-k',
  'Mani Bharathi P': 'mani-bharathi',
  'Jai Surya S': 'jai-surya',
  'Sham Prathik T': 'sham-prathick',
};

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: COMPANY.brandName,
    alternateName: [COMPANY.brandNameAlt, 'ZERO & ONE Tech Solution'],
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
    // No physical office, registration number, legal entity assertion, or unverified
    // statutory directorship is invented in structured data.
    knowsAbout: [
      'Software Products and Applications',
      'Artificial Intelligence',
      'Large Language Models',
      'Intelligent Automation',
      'FinTech and Decision Intelligence',
      'Technology Platforms',
      'Research and Development',
      'Technology Education and Academic Collaboration',
    ],
    founder: {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person-jegatheeshwar`,
      name: 'Jegatheeshwar S',
      jobTitle: 'Founder & Chief Executive Officer',
      description: LEADER_DESCRIPTIONS['jegatheeshwar'],
      worksFor: { '@id': `${SITE_URL}/#organization` },
    },
    employee: LEADERS.filter((leader) => leader.name !== 'Jegatheeshwar S').map((leader) => ({
      '@type': 'Person',
      '@id': `${SITE_URL}/#person-${LEADER_SLUGS[leader.name]}`,
      name: leader.name,
      jobTitle: leader.role,
      description: LEADER_DESCRIPTIONS[LEADER_SLUGS[leader.name]],
      worksFor: { '@id': `${SITE_URL}/#organization` },
    })),
    member: LEADERS.map((leader) => ({
      '@id': `${SITE_URL}/#person-${LEADER_SLUGS[leader.name]}`,
    })),
  };
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: COMPANY.brandName,
    alternateName: COMPANY.brandNameAlt,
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
  return LEADERS.map((leader) => {
    const slug = LEADER_SLUGS[leader.name];
    const image =
      slug === 'jegatheeshwar'
        ? absoluteUrl('/images/leadership/jegatheeshwar.jpg')
        : slug === 'angel-rubi'
          ? absoluteUrl('/images/leadership/angel-rubi.jpg')
          : slug === 'thanunadhan-k'
            ? absoluteUrl('/images/leadership/thanunadhan-k-portrait.jpg')
            : slug === 'mani-bharathi'
              ? absoluteUrl('/images/leadership/mani-bharathi-portrait.jpg')
              : undefined;
    const description =
      slug === 'mani-bharathi'
        ? `${leader.name} is ${LEADER_DESCRIPTIONS[slug]}`
        : `${leader.name} is ${leader.role} of ZERO & ONE (founder-provided role; statutory appointments are separate and not independently verified).`;
    return {
      '@context': 'https://schema.org',
      '@type': 'Person',
      '@id': `${SITE_URL}/#person-${slug}`,
      name: leader.name,
      jobTitle: leader.role,
      description,
      ...(image ? { image } : {}),
      worksFor: { '@id': `${SITE_URL}/#organization` },
      memberOf: { '@id': `${SITE_URL}/#organization` },
    };
  });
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
