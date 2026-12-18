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
  legalName: 'ZERO & ONE TECH SOLUTION PRIVATE LIMITED',
  slogan: 'Build From Zero, Powered By Innovation.',
  siteUrl: SITE_URL,
  // Positioning (factual to website claims)
  identity: 'Global Product-Based Technology Company',
  description:
    'ZERO & ONE is a global product-based technology company developing software products, AI products, LLM solutions, technology platforms, intelligent automation systems, and enterprise technology products.',
  defaultTitle: 'ZERO & ONE | Product-Based Technology Company',
  titleTemplate: '%s | ZERO & ONE',
  defaultDescription:
    'ZERO & ONE (ZERO & ONE Tech Solution Private Limited) is a global product-based technology company building software products, AI-powered applications, large language model (LLM) solutions, technology platforms, and intelligent automation systems.',
  keywords: [
    'ZERO & ONE',
    'ZERO AND ONE',
    'ZERO & ONE Tech Solution',
    'ZERO & ONE Tech Solution Private Limited',
    'ZERO & ONE Technology Company',
    'Product-Based Technology Company',
    'Product Development Company',
    'Software Product Development',
    'AI Product Development',
    'Artificial Intelligence Products',
    'AI-Powered Applications',
    'LLM Development',
    'Large Language Model Solutions',
    'Technology Platforms',
    'Application Development',
    'Intelligent Automation',
    'Enterprise Software Products',
    'Digital Innovation',
    'Jegatheeshwar Founder & CEO ZERO & ONE',
    'Angel Rubi Managing Director ZERO & ONE',
    'Thanunathan Director ZERO & ONE',
  ],
  locale: 'en_IN',
  twitterHandle: undefined as string | undefined, // set when official handle exists
} as const;

export type LeaderRole = 'Founder & CEO' | 'Managing Director' | 'Director';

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
    roleLong: 'Founder & CEO of ZERO & ONE TECH SOLUTION PRIVATE LIMITED',
    organization: COMPANY.legalName,
  },
  {
    name: 'Angel Rubi',
    role: 'Managing Director',
    roleLong: 'Managing Director (MD) of ZERO & ONE TECH SOLUTION PRIVATE LIMITED',
    organization: COMPANY.legalName,
  },
  {
    name: 'Thanunathan',
    role: 'Director',
    roleLong: 'Director of ZERO & ONE TECH SOLUTION PRIVATE LIMITED',
    organization: COMPANY.legalName,
  },
];

export function absoluteUrl(path: string = '/'): string {
  const p = path.startsWith('http') ? path : `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  return p;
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
        '@id': `${SITE_URL}/#person-thanunathan`,
        name: 'Thanunathan',
        jobTitle: 'Director',
        worksFor: { '@id': `${SITE_URL}/#organization` },
      },
    ],
    member: [
      { '@id': `${SITE_URL}/#person-jegatheeshwar` },
      { '@id': `${SITE_URL}/#person-angel-rubi` },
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
      description: 'Jegatheeshwar is the Founder & CEO of ZERO & ONE TECH SOLUTION PRIVATE LIMITED.',
      worksFor: { '@id': `${SITE_URL}/#organization` },
      memberOf: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      '@id': `${SITE_URL}/#person-angel-rubi`,
      name: 'Angel Rubi',
      jobTitle: 'Managing Director',
      description: 'Angel Rubi is the Managing Director (MD) of ZERO & ONE TECH SOLUTION PRIVATE LIMITED.',
      worksFor: { '@id': `${SITE_URL}/#organization` },
      memberOf: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      '@id': `${SITE_URL}/#person-thanunathan`,
      name: 'Thanunathan',
      jobTitle: 'Director',
      description: 'Thanunathan is a Director of ZERO & ONE TECH SOLUTION PRIVATE LIMITED.',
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
