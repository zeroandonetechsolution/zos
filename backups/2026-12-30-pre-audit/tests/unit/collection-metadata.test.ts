import { describe, expect, it } from 'vitest';
import {
  metadata as careersMetadata,
} from '@/app/(frontend)/careers/page';
import {
  metadata as researchMetadata,
} from '@/app/(frontend)/research/page';
import {
  metadata as technologyMetadata,
} from '@/app/(frontend)/technology/page';
import {
  metadata as productsMetadata,
} from '@/app/(frontend)/products/page';
import {
  metadata as newsroomMetadata,
} from '@/app/(frontend)/newsroom/page';
import {
  metadata as donateMetadata,
} from '@/app/(frontend)/donate/page';
import {
  metadata as contactMetadata,
} from '@/app/(frontend)/contact/page';
import {
  metadata as insightsMetadata,
} from '@/app/(frontend)/insights/page';

const collectionPages = [
  { path: '/careers', metadata: careersMetadata },
  { path: '/research', metadata: researchMetadata },
  { path: '/technology', metadata: technologyMetadata },
  { path: '/products', metadata: productsMetadata },
  { path: '/newsroom', metadata: newsroomMetadata },
  { path: '/donate', metadata: donateMetadata },
  { path: '/contact', metadata: contactMetadata },
  { path: '/insights', metadata: insightsMetadata },
];

describe('collection page metadata consistency', () => {
  for (const page of collectionPages) {
    it(`keeps title, description, canonical, Open Graph and Twitter aligned for ${page.path}`, () => {
      const meta = page.metadata;
      const title = meta.title;
      expect(title).toBeTruthy();
      expect(typeof title).toBe('object');
      const absolute = title && typeof title === 'object' && 'absolute' in title
        ? String(title.absolute)
        : '';
      const description = String(meta.description || '');

      const brandMatches = absolute.match(/ZERO\s*&\s*ONE/gi) || [];
      expect(brandMatches).toHaveLength(1);
      expect(absolute.length).toBeLessThanOrEqual(65);
      expect(description.length).toBeGreaterThanOrEqual(60);
      expect(description.length).toBeLessThanOrEqual(160);
      expect(String(meta.alternates?.canonical)).toBe(page.path);
      expect(String(meta.openGraph?.url)).toBe(page.path);
      expect(String(meta.openGraph?.title)).toBe(absolute);
      expect(String(meta.openGraph?.description)).toBe(description);
      expect(meta.twitter?.title).toBe(absolute);
      expect(meta.twitter?.description).toBe(description);
      expect((meta.twitter as { card?: string } | null | undefined)?.card).toBe(
        'summary_large_image',
      );
      expect(JSON.stringify(meta)).not.toContain('vercel.app');
    });
  }
});
