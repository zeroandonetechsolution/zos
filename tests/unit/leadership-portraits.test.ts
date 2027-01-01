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
    const director = LEADERSHIP_PROFILES.find((profile) => profile.slug === 'thanunadhan-k');
    const cs = LEADERSHIP_PROFILES.find((profile) => profile.slug === 'mani-bharathi');

    expect(ceo?.portrait?.src).toBe('/images/leadership/jegatheeshwar.jpg');
    expect(md?.portrait?.src).toBe('/images/leadership/angel-rubi.jpg');
    expect(director?.portrait?.src).toBe('/images/leadership/thanunadhan-k-portrait.jpg');
    expect(cs?.portrait?.src).toBe('/images/leadership/mani-bharathi-portrait.jpg');
    expect(md?.portrait?.alt).toContain('Managing Director');
    expect(md?.portrait?.alt).toContain('ZERO & ONE');
    expect(director?.portrait?.alt).toContain('Director');
    expect(director?.portrait?.alt).toContain('ZERO & ONE');
    expect(cs?.portrait?.alt).toContain('Non-Executive Director');
    expect(cs?.portrait?.alt).toContain('ZERO & ONE');

    for (const profile of [ceo, md, director, cs]) {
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

    for (const profile of LEADERSHIP_PROFILES) {
      if (
        profile.slug === 'jegatheeshwar' ||
        profile.slug === 'angel-rubi' ||
        profile.slug === 'thanunadhan-k' ||
        profile.slug === 'mani-bharathi'
      ) {
        continue;
      }
      expect(profile.portrait, profile.slug).toBeNull();
    }
  });

  it('includes all founder-provided profiles with governance notes and no invented credentials', () => {
    expect(LEADERSHIP_PROFILES.map((profile) => profile.name)).toEqual([
      'Jegatheeshwar S',
      'Angel Rubi A',
      'Thanunadhan K',
      'Mani Bharathi P',
      'Jai Surya S',
      'Sham Prathik T',
    ]);

    const bySlug = Object.fromEntries(
      LEADERSHIP_PROFILES.map((profile) => [profile.slug, profile]),
    );

    expect(bySlug['jegatheeshwar']).toMatchObject({
      role: 'Founder & Chief Executive Officer',
    });
    expect(bySlug['jegatheeshwar']?.governanceNote).toMatch(/not been independently verified/i);

    expect(bySlug['angel-rubi']?.role).toBe('President & Managing Director');
    expect(bySlug['thanunadhan-k']?.role).toBe('Director');
    expect(bySlug['mani-bharathi']?.role).toBe(
      'Chief Strategy Officer & Non-Executive Director',
    );
    expect(bySlug['mani-bharathi']?.governanceNote).toMatch(/founder-confirmed/i);
    expect(bySlug['jai-surya']?.role).toBe('Chief Technology Officer');
    expect(bySlug['jai-surya']?.governanceNote).toMatch(/not been independently verified/i);
    expect(bySlug['sham-prathick']?.role).toBe('Chief Operating Officer');

    for (const profile of LEADERSHIP_PROFILES) {
      expect(profile.governanceNote).toBeTruthy();
      expect(profile.role.replace('Non-Executive Director', '')).not.toMatch(
        /Chairman|Executive Director|Vice Chairman|Independent Director/,
      );
    }
  });

  it('publishes approved portraits in Person JSON-LD on the official origin', () => {
    const people = leadershipPersonJsonLd();
    const ceo = people.find((person) => person.name === 'Jegatheeshwar S');
    const md = people.find((person) => person.name === 'Angel Rubi A');
    const director = people.find((person) => person.name === 'Thanunadhan K');
    const cs = people.find((person) => person.name === 'Mani Bharathi P');

    expect(people).toHaveLength(6);
    expect(ceo?.image).toBe(
      `${CANONICAL_SITE_URL}/images/leadership/jegatheeshwar.jpg`,
    );
    expect(md?.image).toBe(
      `${CANONICAL_SITE_URL}/images/leadership/angel-rubi.jpg`,
    );
    expect(director?.image).toBe(
      `${CANONICAL_SITE_URL}/images/leadership/thanunadhan-k-portrait.jpg`,
    );
    expect(cs?.image).toBe(
      `${CANONICAL_SITE_URL}/images/leadership/mani-bharathi-portrait.jpg`,
    );
    expect(JSON.stringify(people)).not.toContain('vercel.app');
    expect(cs?.description).toMatch(/founder-confirmed role/i);
    expect(cs?.description).not.toMatch(/not independently verified/i);
  });

  it('publishes factual Person JSON-LD for the other leaders without invented images', () => {
    const people = leadershipPersonJsonLd();
    const cto = people.find((person) => person.name === 'Jai Surya S');
    const coo = people.find((person) => person.name === 'Sham Prathik T');
    const cs = people.find((person) => person.name === 'Mani Bharathi P');
    const director = people.find((person) => person.name === 'Thanunadhan K');

    expect(people.map((person) => person.name)).toEqual([
      'Jegatheeshwar S',
      'Angel Rubi A',
      'Thanunadhan K',
      'Mani Bharathi P',
      'Jai Surya S',
      'Sham Prathik T',
    ]);

    expect(cto).toMatchObject({
      '@id': `${CANONICAL_SITE_URL}/#person-jai-surya`,
      jobTitle: 'Chief Technology Officer',
    });
    expect(cto?.description).toMatch(/founder-provided role/i);

    expect(coo).toMatchObject({
      '@id': `${CANONICAL_SITE_URL}/#person-sham-prathick`,
      jobTitle: 'Chief Operating Officer',
    });

    expect(cs).toMatchObject({
      '@id': `${CANONICAL_SITE_URL}/#person-mani-bharathi`,
      jobTitle: 'Chief Strategy Officer & Non-Executive Director',
    });
    expect(cs?.description).toMatch(/founder-confirmed role/i);
    expect(director).toMatchObject({
      '@id': `${CANONICAL_SITE_URL}/#person-thanunadhan-k`,
      jobTitle: 'Director',
    });

    for (const person of [cto, coo]) {
      expect(person).not.toHaveProperty('image');
    }

    const organization = organizationJsonLd();
    expect(organization.member).toHaveLength(6);
    expect(organization.founder).toMatchObject({
      name: 'Jegatheeshwar S',
      jobTitle: 'Founder & Chief Executive Officer',
    });
    expect(organization.employee.map((person) => person.name)).toEqual([
      'Angel Rubi A',
      'Thanunadhan K',
      'Mani Bharathi P',
      'Jai Surya S',
      'Sham Prathik T',
    ]);
  });
});
