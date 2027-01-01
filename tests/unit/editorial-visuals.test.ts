import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

const VISUALS = [
  {
    src: '/images/contact/institutional-connection.jpg',
    minWidth: 900,
    minHeight: 1800,
    ratio: 2,
  },
  {
    src: '/images/donate/support-and-growth.jpg',
    minWidth: 900,
    minHeight: 2900,
    ratio: 3,
  },
];

describe('contact and donation editorial visuals', () => {
  it('ships tall, high-resolution bespoke artwork for the form side panels', async () => {
    for (const visual of VISUALS) {
      const asset = path.join(process.cwd(), 'public', visual.src.replace(/^\//, ''));
      expect(existsSync(asset), asset).toBe(true);
      expect(statSync(asset).size, asset).toBeGreaterThan(50_000);

      const metadata = await sharp(asset).metadata();
      expect(metadata.format).toBe('jpeg');
      expect(metadata.width ?? 0).toBeGreaterThanOrEqual(visual.minWidth);
      expect(metadata.height ?? 0).toBeGreaterThanOrEqual(visual.minHeight);
      expect((metadata.height ?? 0) / (metadata.width ?? 1)).toBeCloseTo(visual.ratio, 1);
    }
  });
});
