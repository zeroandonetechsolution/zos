import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const CANONICAL_ORIGIN = 'https://www.zeroandonetechsolution.com';

describe('sitemap and robots canonical domain', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('emits only canonical official URLs even with a legacy env value', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://zeroone-phi.vercel.app');
    const { GET } = await import('@/app/sitemap.xml/route');
    const response = await GET();
    const xml = await response.text();
    const locations = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), (match) => match[1]);

    expect(response.status).toBe(200);
    expect(locations.length).toBeGreaterThan(0);
    expect(new Set(locations).size).toBe(locations.length);

    for (const location of locations) {
      expect(
        location === `${CANONICAL_ORIGIN}/` || location.startsWith(`${CANONICAL_ORIGIN}/`),
      ).toBe(true);
    }

    expect(locations).toContain(`${CANONICAL_ORIGIN}/`);
    expect(locations).toContain(`${CANONICAL_ORIGIN}/about/company-profile`);
    expect(locations).toContain(`${CANONICAL_ORIGIN}/products/miracle-lamp`);
    expect(locations.some((location) => location.includes('vercel.app'))).toBe(false);
    expect(locations).not.toContain(`${CANONICAL_ORIGIN}/zos`);
    expect(locations).not.toContain(`${CANONICAL_ORIGIN}/control-center`);
    expect(locations).not.toContain(`${CANONICAL_ORIGIN}/company-profile`);
  });

  it('points robots.txt at the canonical sitemap URL', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://zeroone-phi.vercel.app');
    const { GET } = await import('@/app/robots.txt/route');
    const response = GET();
    const text = await response.text();

    expect(response.status).toBe(200);
    expect(text).toContain(`Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`);
    expect(text).toContain(`# Official site: ${CANONICAL_ORIGIN}`);
    expect(text).not.toContain('vercel.app');
  });
});
