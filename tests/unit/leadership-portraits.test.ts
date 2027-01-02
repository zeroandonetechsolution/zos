import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { LEADERSHIP_PROFILES } from '@/content/leadership';
import { LEADERS as GAZETTE_LEADERS } from '@/content/newsletter';
import {
  CANONICAL_SITE_URL,
  LEADERS,
  leadershipPersonJsonLd,
  organizationJsonLd,
} from '@/lib/seo';

const EXPECTED_LEADERS = [
  {
    name: 'Jegatheeshwar S',
    role: 'Founder, Chief Executive Officer & Chairman',
    slug: 'jegatheeshwar',
  },
  {
    name: 'Hema Sri M',
    role: 'Co-Founder, Chief Financial Officer & Vice Chairman',
    slug: 'hema-sri',
  },
  {
    name: 'Angel Rubi A',
    role: 'Managing Director',
    slug: 'angel-rubi',
  },
  {
    name: 'Thanunadhan K',
    role: 'Executive Director',
    slug: 'thanunadhan-k',
  },
  {
    name: 'Mani Bharthi P',
    role: 'Chief Strategy Officer & Non-Executive Director',
    slug: 'mani-bharathi',
  },
  {
    name: 'Jai Surya S',
    role: 'Chief Technical Officer & Independent Director',
    slug: 'jai-surya',
  },
  {
    name: 'Sham Prathik T',
    role: 'Chief Operating Officer & Director – Operations',
    slug: 'sham-prathick',
  },
] as const;

describe('leadership profiles', () => {
  it('uses approved portrait assets with factual alt text', () => {
    const ceo = LEADERSHIP_PROFILES.find((profile) => profile.slug === 'jegatheeshwar');
    const cfo = LEADERSHIP_PROFILES.find((profile) => profile.slug === 'hema-sri');
    const md = LEADERSHIP_PROFILES.find((profile) => profile.slug === 'angel-rubi');
    const director = LEADERSHIP_PROFILES.find((profile) => profile.slug === 'thanunadhan-k');
    const cs = LEADERSHIP_PROFILES.find((profile) => profile.slug === 'mani-bharathi');

    expect(ceo?.portrait?.src).toBe('/images/leadership/jegatheeshwar.jpg');
    expect(cfo?.portrait?.src).toBe('/images/leadership/hema-sri.jpg');
    expect(md?.portrait?.src).toBe('/images/leadership/angel-rubi.jpg');
    expect(director?.portrait?.src).toBe('/images/leadership/thanunadhan-k-portrait.jpg');
    expect(cs?.portrait?.src).toBe('/images/leadership/mani-bharathi-portrait.jpg');
    expect(ceo?.portrait?.alt).toContain('Founder, Chief Executive Officer & Chairman');
    expect(cfo?.portrait?.alt).toContain('Co-Founder, Chief Financial Officer & Vice Chairman');
    expect(md?.portrait?.alt).toContain('Managing Director');
    expect(md?.portrait?.alt).toContain('ZERO & ONE');
    expect(director?.portrait?.alt).toContain('Executive Director');
    expect(director?.portrait?.alt).toContain('ZERO & ONE');
    expect(cs?.portrait?.alt).toContain('Chief Strategy Officer & Non-Executive Director');
    expect(cs?.portrait?.alt).toContain('ZERO & ONE');

    for (const profile of [ceo, cfo, md, director, cs]) {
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
        profile.slug === 'hema-sri' ||
        profile.slug === 'angel-rubi' ||
        profile.slug === 'thanunadhan-k' ||
        profile.slug === 'mani-bharathi'
      ) {
        continue;
      }
      expect(profile.portrait, profile.slug).toBeNull();
    }
  });

  it('uses founder-provided slogans for Jegatheeshwar S, Hema Sri M, Thanunadhan K and Mani Bharthi P', () => {
    const bySlug = Object.fromEntries(
      LEADERSHIP_PROFILES.map((profile) => [profile.slug, profile]),
    );

    expect(bySlug.jegatheeshwar?.slogan).toEqual({
      quote: 'My Enemies Are Many, My Equals Are None.',
      attribution: 'Napoleon Bonaparte - Jegatheeshwar S',
    });
    expect(bySlug['hema-sri']?.slogan).toEqual({
      quote: 'Hustle Like a Queen, Rule Like a Boss.',
      attribution: '-Hema Sri',
    });
    expect(bySlug['thanunadhan-k']?.slogan).toEqual({
      quote: 'Wisdom lies in discerning the true nature of things.',
      attribution: 'Thiruvalluvar - Thanunadhan K',
    });
    expect(bySlug['mani-bharathi']?.slogan).toEqual({
      quote:
        'Beloved, let us love one another, for love is from God, and whoever loves has been born of God and knows God.',
      attribution: 'John 4:7 - Mani Bharthi P',
    });

    for (const slug of ['angel-rubi', 'jai-surya', 'sham-prathick']) {
      expect(bySlug[slug]?.slogan, slug).toBeUndefined();
    }
  });

  it('includes all founder-provided profiles with proposed designations and governance notes', () => {
    expect(LEADERSHIP_PROFILES.map((profile) => profile.name)).toEqual(
      EXPECTED_LEADERS.map((leader) => leader.name),
    );
    expect(LEADERSHIP_PROFILES.map(({ name, role }) => ({ name, role }))).toEqual(
      EXPECTED_LEADERS.map(({ name, role }) => ({ name, role })),
    );
    expect(LEADERS.map(({ name, role }) => ({ name, role }))).toEqual(
      EXPECTED_LEADERS.map(({ name, role }) => ({ name, role })),
    );
    expect(GAZETTE_LEADERS.map(({ name, role }) => ({ name, role }))).toEqual(
      EXPECTED_LEADERS.map(({ name, role }) => ({ name, role })),
    );

    const bySlug = Object.fromEntries(
      LEADERSHIP_PROFILES.map((profile) => [profile.slug, profile]),
    );

    for (const expected of EXPECTED_LEADERS) {
      expect(bySlug[expected.slug]?.role).toBe(expected.role);
      expect(bySlug[expected.slug]?.summary).toContain(expected.role);
    }

    for (const profile of LEADERSHIP_PROFILES) {
      expect(profile.governanceNote).toMatch(/founder-provided proposed designation/i);
      expect(profile.governanceNote).toMatch(/not been independently verified/i);
      expect(profile.governanceNote).not.toMatch(/founder-confirmed/i);
      expect(profile.role).not.toMatch(/\b(?:CEO|CFO|CSO|CTO|COO)\b/);
    }
    expect(bySlug['jai-surya']?.governanceNote).toMatch(/Independent Director role/i);
  });

  it('publishes approved portraits in Person JSON-LD on the official origin', () => {
    const people = leadershipPersonJsonLd();
    const ceo = people.find((person) => person.name === 'Jegatheeshwar S');
    const cfo = people.find((person) => person.name === 'Hema Sri M');
    const md = people.find((person) => person.name === 'Angel Rubi A');
    const director = people.find((person) => person.name === 'Thanunadhan K');
    const cs = people.find((person) => person.name === 'Mani Bharthi P');

    expect(people).toHaveLength(7);
    expect(ceo?.image).toBe(
      `${CANONICAL_SITE_URL}/images/leadership/jegatheeshwar.jpg`,
    );
    expect(cfo?.image).toBe(
      `${CANONICAL_SITE_URL}/images/leadership/hema-sri.jpg`,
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
    expect(cs?.description).toMatch(/founder-provided proposed designation/i);
    expect(cs?.description).toMatch(/not been independently verified/i);
  });

  it('publishes factual Person JSON-LD for every leader without invented images', () => {
    const people = leadershipPersonJsonLd();

    expect(people.map((person) => person.name)).toEqual(
      EXPECTED_LEADERS.map((leader) => leader.name),
    );

    for (const expected of EXPECTED_LEADERS) {
      const person = people.find((candidate) => candidate.name === expected.name);
      expect(person).toMatchObject({
        '@id': `${CANONICAL_SITE_URL}/#person-${expected.slug}`,
        jobTitle: expected.role,
      });
      expect(person?.description).toMatch(/founder-provided proposed designation/i);
      expect(person?.description).toMatch(/not been independently verified/i);
    }

    const hema = people.find((person) => person.name === 'Hema Sri M');
    const jai = people.find((person) => person.name === 'Jai Surya S');
    const sham = people.find((person) => person.name === 'Sham Prathik T');
    for (const person of [jai, sham]) {
      expect(person).not.toHaveProperty('image');
    }
    expect(hema).toHaveProperty(
      'image',
      `${CANONICAL_SITE_URL}/images/leadership/hema-sri.jpg`,
    );

    const organization = organizationJsonLd();
    expect(organization.member).toHaveLength(7);
    expect(organization.member.map((person) => person['@id'])).toEqual(
      EXPECTED_LEADERS.map(
        (leader) => `${CANONICAL_SITE_URL}/#person-${leader.slug}`,
      ),
    );
    expect(organization.founder).toMatchObject({
      name: 'Jegatheeshwar S',
      jobTitle: 'Founder, Chief Executive Officer & Chairman',
    });
    expect(organization.employee.map((person) => person.name)).toEqual(
      EXPECTED_LEADERS.slice(1).map((leader) => leader.name),
    );
    expect(organization.employee.map((person) => person.jobTitle)).toEqual(
      EXPECTED_LEADERS.slice(1).map((leader) => leader.role),
    );
  });
});
