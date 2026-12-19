import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { LEADERSHIP_PROFILES } from '@/content/leadership';
import { CANONICAL_SITE_URL, leadershipPersonJsonLd } from '@/lib/seo';

describe('leadership portraits', () => {
  it('uses approved portrait assets with factual alt text', () => {
    const ceo = LEADERSHIP_PROFILES.find((profile) => profile.slug === 'jegatheeshwar');
    const md = LEADERSHIP_PROFILES.find((profile) => profile.slug === 'angel-rubi');

    expect(ceo?.portrait?.src).toBe('/images/leadership/jegatheeshwar.jpg');
    expect(md?.portrait?.src).toBe('/images/leadership/angel-rubi.jpg');
    expect(md?.portrait?.alt).toContain('Managing Director');
    expect(md?.portrait?.alt).toContain('ZERO & ONE');

    for (const profile of [ceo, md]) {
      const portrait = profile?.portrait;
      expect(portrait, profile?.slug).toBeTruthy();
      if (!portrait) continue;
      const asset = path.join(
        process.cwd(),
        'public',
        portrait.src.replace(/^\//, ''),
      );
      expect(existsSync(asset), asset).toBe(true);
      expect(statSync(asset).size, asset).toBeGreaterThan(10_000);
    }
  });

  it('publishes the MD portrait in Person JSON-LD on the official origin', () => {
    const people = leadershipPersonJsonLd();
    const md = people.find((person) => person.name === 'Angel Rubi');

    expect(md?.image).toBe(
      `${CANONICAL_SITE_URL}/images/leadership/angel-rubi.jpg`,
    );
    expect(JSON.stringify(people)).not.toContain('vercel.app');
  });
});
