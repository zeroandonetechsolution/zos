import { describe, expect, it } from 'vitest';
import nextConfig from '../../next.config';

describe('Next.js header policy', () => {
  it('keeps global security headers and adds cache headers for public assets', async () => {
    const rules = await nextConfig.headers!();

    const global = rules.find((rule) => rule.source === '/(.*)');
    expect(global?.headers.some((h) => h.key === 'X-Content-Type-Options')).toBe(true);
    expect(global?.headers.some((h) => h.key === 'Content-Security-Policy')).toBe(true);

    for (const source of ['/images/:path*', '/brand/:path*', '/icon.png', '/site.webmanifest']) {
      const rule = rules.find((item) => item.source === source);
      const cacheHeader = rule?.headers.find((h) => h.key === 'Cache-Control');
      expect(cacheHeader?.value).toMatch(/^public, max-age=\d+/);
      expect(cacheHeader?.value).not.toContain('must-revalidate');
    }
  });

  it('marks private and API paths noindex, nofollow', async () => {
    const rules = await nextConfig.headers!();
    const privateSources = [
      '/zos',
      '/zos/:path*',
      '/control-center',
      '/control-center/:path*',
      '/control-room',
      '/control-room/:path*',
      '/admin',
      '/admin/:path*',
      '/login',
      '/login/:path*',
      '/api',
      '/api/:path*',
    ];

    for (const source of privateSources) {
      const rule = rules.find((item) => item.source === source);
      const robotsHeader = rule?.headers.find((h) => h.key === 'X-Robots-Tag');
      expect(robotsHeader?.value).toBe('noindex, nofollow');
    }
  });
});
