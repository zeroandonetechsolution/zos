import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { JsonLd } from '@/components/seo/JsonLd';
import { ShareBar } from '@/components/newsroom/ShareBar';
import {
  CANONICAL_SITE_URL,
  COMPANY,
  absoluteUrl,
  canonicalPath,
  jobPostingJsonLd,
  normalizeEmploymentType,
  organizationJsonLd,
  websiteJsonLd,
  withBrandTitle,
} from '@/lib/seo';

describe('SEO URL and title helpers', () => {
  it('builds canonical absolute URLs for paths and normalizes stale hosts', () => {
    expect(absoluteUrl('/insights/example')).toBe(
      `${CANONICAL_SITE_URL}/insights/example`,
    );
    expect(absoluteUrl('about')).toBe(`${CANONICAL_SITE_URL}/about`);
    expect(absoluteUrl('https://zeroandonetechsolution.com/about?x=1#top')).toBe(
      `${CANONICAL_SITE_URL}/about?x=1#top`,
    );
    expect(absoluteUrl('https://zeroone-phi.vercel.app/newsroom/demo')).toBe(
      `${CANONICAL_SITE_URL}/newsroom/demo`,
    );
    expect(absoluteUrl('https://cdn.example.com/image.png')).toBe(
      'https://cdn.example.com/image.png',
    );
  });

  it('normalizes configured canonical paths without leaking noncanonical hosts', () => {
    expect(canonicalPath(undefined, '/about')).toBe('/about');
    expect(canonicalPath('about', '/fallback')).toBe('/about');
    expect(canonicalPath('/about/', '/fallback')).toBe('/about');
    expect(canonicalPath('/', '/fallback')).toBe('/');
    expect(
      canonicalPath('https://zeroandonetechsolution.com/about/?ref=nav#team', '/fallback'),
    ).toBe('/about?ref=nav');
    expect(canonicalPath('https://zeroone-phi.vercel.app/about/', '/fallback')).toBe(
      '/about',
    );
    expect(canonicalPath('about/team/', '/fallback')).toBe('/about/team');
    expect(canonicalPath('https://external.example.com/guide', '/fallback')).toBe(
      'https://external.example.com/guide',
    );
    expect(canonicalPath('https://[invalid', '/fallback')).toBe('/fallback');
  });

  it('adds the brand suffix once without duplicating existing brand mentions', () => {
    expect(withBrandTitle('Privacy Policy')).toBe('Privacy Policy | ZERO & ONE');
    expect(withBrandTitle('Leadership | ZERO & ONE')).toBe('Leadership | ZERO & ONE');
    expect(
      withBrandTitle('About ZERO & ONE | Independent Multi-Product Technology Company'),
    ).toBe('About ZERO & ONE | Independent Multi-Product Technology Company');
    expect(withBrandTitle('ZERO & ONE Launches Platform')).toBe(
      'ZERO & ONE Launches Platform',
    );
    expect(withBrandTitle('')).toBe(COMPANY.defaultTitle);
  });

  it('keeps default metadata lengths concise', () => {
    expect(COMPANY.defaultTitle.length).toBeLessThanOrEqual(60);
    expect(COMPANY.defaultDescription.length).toBeLessThanOrEqual(160);
    expect(COMPANY.defaultDescription).toContain('Zero & One Tech Solution Pvt., Ltd.');
  });
});

describe('structured data helpers', () => {
  it('emits official canonical identity without legacy hosts or invented business facts', () => {
    const organization = organizationJsonLd();
    const website = websiteJsonLd();
    const serialized = JSON.stringify([organization, website]);

    expect(organization.url).toBe(CANONICAL_SITE_URL);
    expect(organization.name).toBe(COMPANY.legalName);
    expect(organization.email).toBe('info@zeroandonetechsolution.com');
    expect(organization.telephone).toBe('+91 9514518197');
    expect(organization.contactPoint).toEqual([
      {
        '@type': 'ContactPoint',
        contactType: 'corporate enquiries',
        email: 'info@zeroandonetechsolution.com',
        telephone: '+91 9514518197',
        url: `${CANONICAL_SITE_URL}/contact`,
        availableLanguage: ['English'],
      },
    ]);
    expect(organization.sameAs).toEqual([
      'https://www.instagram.com/zos_itwing/',
      'https://www.youtube.com/@zos_itwing',
      'https://x.com/zos_itwing',
    ]);
    expect(website.url).toBe(CANONICAL_SITE_URL);
    expect(website.potentialAction.target.urlTemplate).toBe(
      `${CANONICAL_SITE_URL}/insights?search={search_term_string}`,
    );
    expect(serialized).not.toContain('vercel.app');
    expect(organization).not.toHaveProperty('address');
  });

  it('normalizes supported employment types and rejects unknown values', () => {
    expect(normalizeEmploymentType('full_time')).toBe('FULL_TIME');
    expect(normalizeEmploymentType('Full-Time')).toBe('FULL_TIME');
    expect(normalizeEmploymentType('intern')).toBe('INTERN');
    expect(normalizeEmploymentType('per diem')).toBe('PER_DIEM');
    expect(normalizeEmploymentType('not-a-real-type')).toBeUndefined();
  });

  it('builds a valid JobPosting from available facts only', () => {
    const posting = jobPostingJsonLd({
      title: 'Applied AI Engineer',
      description: 'Build grounded systems.',
      urlPath: '/careers/applied-ai-decision-intelligence-engineer',
      employmentType: 'full_time',
      datePosted: '2026-11-30T09:21:32.548Z',
      dateModified: '2026-11-30T09:21:33.366Z',
      location: 'Remote / Hybrid',
    });

    expect(posting.url).toBe(
      `${CANONICAL_SITE_URL}/careers/applied-ai-decision-intelligence-engineer`,
    );
    expect(posting.mainEntityOfPage).toBe(posting.url);
    expect(posting.datePosted).toBe('2026-11-30T09:21:32.548Z');
    expect(posting.dateModified).toBe('2026-11-30T09:21:33.366Z');
    expect(posting.employmentType).toBe('FULL_TIME');
    expect(posting.hiringOrganization).not.toHaveProperty('sameAs');
    expect(posting.jobLocation).toEqual({ '@type': 'Place', name: 'Remote / Hybrid' });
    expect(typeof posting.jobLocation).toBe('object');
    expect(JSON.stringify(posting)).not.toContain('vercel.app');
  });
});

describe('JSON-LD rendering and share links', () => {
  it('escapes script-breaking content in JSON-LD output', () => {
    const payload = { value: '</script><script>alert(1)</script>' };
    const html = renderToStaticMarkup(React.createElement(JsonLd, { data: payload }));

    expect(html).toContain('\\u003c/script>');
    expect(html).not.toContain('</script><script>');
    const json = html.replace(/^<script[^>]*>/, '').replace(/<\/script>$/, '');
    expect(JSON.parse(json)).toEqual(payload);
  });

  it('renders absolute canonical share URLs during server rendering', () => {
    const html = renderToStaticMarkup(
      React.createElement(ShareBar, {
        title: 'Why We Build From Zero',
        urlPath: '/insights/why-we-build-from-zero',
      }),
    );
    const encoded = encodeURIComponent(
      `${CANONICAL_SITE_URL}/insights/why-we-build-from-zero`,
    );

    expect(html).toContain(`linkedin.com/sharing/share-offsite/?url=${encoded}`);
    expect(html).toContain(`x.com/intent/tweet?text=`);
    expect(html).toContain(`&amp;url=${encoded}`);
    expect(html).not.toContain('url=%2Finsights');
    expect(html).not.toContain('vercel.app');
  });
});
