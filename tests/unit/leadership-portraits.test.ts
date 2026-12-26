import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { LEADERSHIP_PROFILES } from '@/content/leadership';
import {
  CANONICAL_SITE_URL,
  leadershipPersonJsonLd,
  organizationJsonLd,
} from '@/lib/seo';

describe('leadership profiles', () => {
  it('uses approved portrait assets with factual alt text', () => {
    const ceo = LEADERSHIP_PROFILES.find((profile) => profile.slug === 'jegatheeshwar');
    const md = LEADERSHIP_PROFILES.find((profile) => profile.slug === 'angel-rubi');

    expect(ceo?.portrait?.src).toBe('/images/leadership/jegatheeshwar.jpg');
    expect(md?.portrait?.src).toBe('/images/leadership/angel-rubi.jpg');
    expect(md?.portrait?.alt).toContain('Managing Director');
    expect(md?.portrait?.alt).toContain('Zero & One Tech Solution Pvt., Ltd.');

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

  it('includes Jai Surya as Chief Technical Officer and Sham Prathik as Chief Operating Officer', () => {
    const cto = LEADERSHIP_PROFILES.find((profile) => profile.slug === 'jai-surya');
    const coo = LEADERSHIP_PROFILES.find((profile) => profile.slug === 'sham-prathik');

    expect(LEADERSHIP_PROFILES).toHaveLength(5);
    expect(cto).toMatchObject({
      name: 'Jai Surya',
      role: 'Chief Technical Officer',
      initials: 'JS',
      portrait: null,
    });
    expect(coo).toMatchObject({
      name: 'Sham Prathik',
      role: 'Chief Operating Officer',
      initials: 'SP',
      portrait: null,
    });
  });

  it('publishes the MD portrait in Person JSON-LD on the official origin', () => {
    const people = leadershipPersonJsonLd();
    const md = people.find((person) => person.name === 'Angel Rubi');

    expect(people).toHaveLength(5);
    expect(md?.image).toBe(
      `${CANONICAL_SITE_URL}/images/leadership/angel-rubi.jpg`,
    );
    expect(JSON.stringify(people)).not.toContain('vercel.app');
  });

  it('publishes factual Person JSON-LD for the CTO and COO without invented images', () => {
    const people = leadershipPersonJsonLd();
    const cto = people.find((person) => person.name === 'Jai Surya');
    const coo = people.find((person) => person.name === 'Sham Prathik');

    expect(cto).toMatchObject({
      '@id': `${CANONICAL_SITE_URL}/#person-jai-surya`,
      jobTitle: 'Chief Technical Officer',
    });
    expect(coo).toMatchObject({
      '@id': `${CANONICAL_SITE_URL}/#person-sham-prathik`,
      jobTitle: 'Chief Operating Officer',
    });
    expect(cto).not.toHaveProperty('image');
    expect(coo).not.toHaveProperty('image');

    const organization = organizationJsonLd();
    expect(organization.member).toHaveLength(5);
    expect(organization.employee.map((person) => person.name)).toEqual([
      'Angel Rubi',
      'Jai Surya',
      'Sham Prathik',
      'Thanunathan',
    ]);
  });
});
