import { isValidElement, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import nextConfig from '../../next.config';
import { config as middlewareConfig } from '@/middleware';
import HomePage from '@/app/(frontend)/page';
import AboutPage from '@/app/(frontend)/about/page';
import { CorporatePageView } from '@/components/content/CorporatePageView';

function findElement(node: ReactNode, type: unknown): React.ReactElement | null {
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findElement(child, type);
      if (found) return found;
    }
    return null;
  }
  if (!isValidElement(node)) return null;
  if (node.type === type) return node;
  return findElement((node.props as { children?: ReactNode }).children, type);
}

describe('root and About route separation', () => {
  it('does not configure redirects or rewrites that remap the root route', () => {
    const config = nextConfig as Record<string, unknown>;
    expect(config.redirects).toBeUndefined();
    expect(config.rewrites).toBeUndefined();

    const matcher = middlewareConfig.matcher as Array<string | { source: string }>;
    const rootMatchers = matcher
      .map((entry) => (typeof entry === 'string' ? entry : entry.source))
      .filter((source) => source === '/' || source === '/(.*)' || source === '/:path*');
    expect(rootMatchers).toEqual([]);
  });

  it('renders the Home page component with the universe page identity', async () => {
    const page = await HomePage();
    expect(isValidElement(page)).toBe(true);
    expect((page as React.ReactElement<Record<string, unknown>>).props['data-page-identity']).toBe(
      'universe',
    );
  });

  it('renders the About page component for the /about route', async () => {
    const page = await AboutPage();
    const view = findElement(page, CorporatePageView);
    expect(view).toBeTruthy();
    const viewProps = view?.props as {
      page?: { routePath?: string; heroHeadline?: string };
      identity?: string;
    };
    expect(viewProps.page?.routePath).toBe('/about');
    expect(viewProps.page?.heroHeadline).toBe('A Multi-Product Technology Company Built From Zero.');
    expect(viewProps.identity).toBeUndefined();
  });
});
