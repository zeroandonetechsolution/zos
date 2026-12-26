import type { LeaderRole } from '@/lib/seo';

export interface LeaderPortrait {
  /** Public path, e.g. /images/leadership/jegatheeshwar.jpg */
  src: string;
  alt: string;
}

export interface LeadershipProfile {
  slug: string;
  name: string;
  role: LeaderRole;
  initials: string;
  /** Approved profile copy. Do not add qualifications, achievements or invented claims. */
  summary: string;
  /**
   * Authentic, approved portrait only.
   *
   * Set this to the real photograph once supplied. Until then the page renders
   * a typographic portrait plate rather than a substitute or generated person.
   *
   * Approved portrait assets (4:5 preferred; use the highest-resolution
   * original available):
   * - /images/leadership/jegatheeshwar.jpg
   * - /images/leadership/angel-rubi.jpg
   * - /images/leadership/thanunathan.jpg
   */
  portrait: LeaderPortrait | null;
}

/**
 * Official leadership profiles.
 *
 * Names, designations and supporting copy are limited to the company's approved
 * public content. Keep names and roles in sync with LEADERS in src/lib/seo.ts.
 */
export const LEADERSHIP_PROFILES: LeadershipProfile[] = [
  {
    slug: 'jegatheeshwar',
    name: 'Jegatheeshwar',
    role: 'Founder & CEO',
    initials: 'J',
    summary:
      'Leads ZERO & ONE as Founder & CEO, guiding the company’s product-based technology vision across software products, AI products, LLM solutions, technology platforms, and intelligent automation systems.',
    portrait: {
      src: '/images/leadership/jegatheeshwar.jpg',
      alt: 'Jegatheeshwar, Founder & CEO of Zero & One Tech Solution Pvt., Ltd.',
    },
  },
  {
    slug: 'angel-rubi',
    name: 'Angel Rubi',
    role: 'Managing Director',
    initials: 'AR',
    summary:
      'Serves as Managing Director of ZERO & ONE, supporting organizational direction and the company’s mission to build impactful digital technology products.',
    portrait: {
      src: '/images/leadership/angel-rubi.jpg',
      alt: 'Angel Rubi, Managing Director of Zero & One Tech Solution Pvt., Ltd.',
    },
  },
  {
    slug: 'jai-surya',
    name: 'Jai Surya',
    role: 'Chief Technical Officer',
    initials: 'JS',
    summary:
      'Serves as Chief Technical Officer of ZERO & ONE, contributing to technology leadership and the advancement of its product-based technology initiatives.',
    portrait: null,
  },
  {
    slug: 'sham-prathik',
    name: 'Sham Prathik',
    role: 'Chief Operating Officer',
    initials: 'SP',
    summary:
      'Serves as Chief Operating Officer of ZERO & ONE, contributing to operational leadership and the advancement of its product-based technology initiatives.',
    portrait: null,
  },
  {
    slug: 'thanunathan',
    name: 'Thanunathan',
    role: 'Director',
    initials: 'T',
    summary:
      'Serves as Director of ZERO & ONE, contributing to company leadership and the growth of its product-based technology initiatives.',
    portrait: null,
  },
];
