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

    for (const profile of LEADERSHIP_PROFILES) {
      if (profile.slug === 'jegatheeshwar' || profile.slug === 'angel-rubi') continue;
      expect(profile.portrait, profile.slug).toBeNull();
    }
  });

  it('includes all founder-provided profiles with governance notes and no invented credentials', () => {
    expect(LEADERSHIP_PROFILES.map((profile) => profile.name)).toEqual([
      'Jegatheeshwar S',
      'Angel Rubi',
      'Thanunathan',
      'Mani Bharathi',
      'Jai Surya',
      'Sham Prathick',
    ]);

    const bySlug = Object.fromEntries(
      LEADERSHIP_PROFILES.map((profile) => [profile.slug, profile]),
    );

    expect(bySlug['jegatheeshwar']).toMatchObject({
      role: 'Founder & CEO',
      additionalRole: 'Chairman of the Board of Directors',
    });
    expect(bySlug['jegatheeshwar']?.governanceNote).toMatch(/not been independently verified/i);

    expect(bySlug['angel-rubi']?.role).toBe('President & Managing Director');
    expect(bySlug['thanunathan']?.role).toBe('Executive Director');
    expect(bySlug['mani-bharathi']?.role).toBe(
      'Non-Executive Director & Chief Strategy Officer',
    );
    expect(bySlug['jai-surya']).toMatchObject({
      role: 'Chief Technology Officer',
      additionalRole: 'Proposed Independent Director',
      proposedRole: true,
    });
    expect(bySlug['jai-surya']?.governanceNote).toMatch(/not a confirmed legal appointment/i);
    expect(bySlug['sham-prathick']).toMatchObject({
      role: 'Chief Operating Officer',
      additionalRole: 'Vice Chairman',
    });

    for (const profile of LEADERSHIP_PROFILES) {
      expect(profile.governanceNote).toBeTruthy();
    }
  });

  it('publishes approved portraits in Person JSON-LD on the official origin', () => {
    const people = leadershipPersonJsonLd();
    const ceo = people.find((person) => person.name === 'Jegatheeshwar S');
    const md = people.find((person) => person.name === 'Angel Rubi');

    expect(people).toHaveLength(6);
    expect(ceo?.image).toBe(
      `${CANONICAL_SITE_URL}/images/leadership/jegatheeshwar.jpg`,
    );
    expect(md?.image).toBe(
      `${CANONICAL_SITE_URL}/images/leadership/angel-rubi.jpg`,
    );
    expect(JSON.stringify(people)).not.toContain('vercel.app');
  });

  it('publishes factual Person JSON-LD for the other leaders without invented images', () => {
    const people = leadershipPersonJsonLd();
    const cto = people.find((person) => person.name === 'Jai Surya');
    const coo = people.find((person) => person.name === 'Sham Prathick');
    const cs = people.find((person) => person.name === 'Mani Bharathi');
    const ed = people.find((person) => person.name === 'Thanunathan');

    expect(people.map((person) => person.name)).toEqual([
      'Jegatheeshwar S',
      'Angel Rubi',
      'Thanunathan',
      'Mani Bharathi',
      'Jai Surya',
      'Sham Prathick',
    ]);

    expect(cto).toMatchObject({
      '@id': `${CANONICAL_SITE_URL}/#person-jai-surya`,
      jobTitle: 'Chief Technology Officer',
    });
    expect(cto?.description).toMatch(/Independent Director role is proposed/i);
    expect(cto?.description).toMatch(/not a confirmed legal appointment/i);

    expect(coo).toMatchObject({
      '@id': `${CANONICAL_SITE_URL}/#person-sham-prathick`,
      jobTitle: 'Chief Operating Officer',
    });
    expect(coo?.description).toMatch(/Vice Chairman/i);

    expect(cs).toMatchObject({
      '@id': `${CANONICAL_SITE_URL}/#person-mani-bharathi`,
      jobTitle: 'Non-Executive Director & Chief Strategy Officer',
    });
    expect(ed).toMatchObject({
      '@id': `${CANONICAL_SITE_URL}/#person-thanunathan`,
      jobTitle: 'Executive Director',
    });

    for (const person of [cto, coo, cs, ed]) {
      expect(person).not.toHaveProperty('image');
    }

    const organization = organizationJsonLd();
    expect(organization.member).toHaveLength(6);
    expect(organization.founder).toMatchObject({
      name: 'Jegatheeshwar S',
      jobTitle: 'Founder & CEO',
    });
    expect(organization.employee.map((person) => person.name)).toEqual([
      'Angel Rubi',
      'Thanunathan',
      'Mani Bharathi',
      'Jai Surya',
      'Sham Prathick',
    ]);
  });
});
