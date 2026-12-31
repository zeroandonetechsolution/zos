import { describe, expect, it } from 'vitest';
import { CANONICAL_SITE_URL, resolveSiteUrl } from '@/lib/seo';

describe('canonical site URL resolution', () => {
  it('falls back to the official www origin when unset or invalid', () => {
    expect(CANONICAL_SITE_URL).toBe('https://www.zeroandonetechsolution.com');
    expect(resolveSiteUrl(undefined)).toBe(CANONICAL_SITE_URL);
    expect(resolveSiteUrl(null)).toBe(CANONICAL_SITE_URL);
    expect(resolveSiteUrl('')).toBe(CANONICAL_SITE_URL);
    expect(resolveSiteUrl('not a url')).toBe(CANONICAL_SITE_URL);
    expect(resolveSiteUrl('javascript:alert(1)')).toBe(CANONICAL_SITE_URL);
  });

  it('normalizes the official apex host and trailing paths to www', () => {
    expect(resolveSiteUrl('https://zeroandonetechsolution.com')).toBe(CANONICAL_SITE_URL);
    expect(resolveSiteUrl('https://www.zeroandonetechsolution.com/')).toBe(CANONICAL_SITE_URL);
    expect(resolveSiteUrl('https://www.zeroandonetechsolution.com/path?x=1#top')).toBe(
      CANONICAL_SITE_URL,
    );
  });

  it('maps legacy Vercel aliases to the official canonical origin', () => {
    expect(resolveSiteUrl('https://zeroone-phi.vercel.app')).toBe(CANONICAL_SITE_URL);
    expect(resolveSiteUrl('https://zeroone-phi.vercel.app/')).toBe(CANONICAL_SITE_URL);
    expect(resolveSiteUrl('https://zero-and-one-tech.vercel.app')).toBe(CANONICAL_SITE_URL);
    expect(resolveSiteUrl('https://zero-and-one-tech-solutions.vercel.app')).toBe(
      CANONICAL_SITE_URL,
    );
  });

  it('preserves local development origins', () => {
    expect(resolveSiteUrl('http://localhost:3000')).toBe('http://localhost:3000');
    expect(resolveSiteUrl('http://127.0.0.1:3100/')).toBe('http://127.0.0.1:3100');
  });
});
