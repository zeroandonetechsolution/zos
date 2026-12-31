import type { LeaderRole } from '@/lib/seo';

export interface LeaderPortrait {
  /** Public path, e.g. /images/leadership/jegatheeshwar.jpg */
  src: string;
  alt: string;
}

export interface LeadershipProfile {
  slug: string;
  name: string;
  /** Core founder-provided role used in structured data. */
  role: LeaderRole;
  /** Additional founder-provided designation or proposed role, shown separately. */
  additionalRole?: string;
  /** True when a board title is proposed rather than a confirmed legal appointment. */
  proposedRole?: boolean;
  /** Governance clarification displayed with the profile. */
  governanceNote?: string;
  initials: string;
  /** Approved profile copy. Do not add qualifications, achievements or invented claims. */
  summary: string;
  /**
   * Authentic, approved portrait only.
   *
   * Set this to the real photograph once supplied. Until then the page renders
   * a typographic portrait plate rather than a substitute or generated person.
   */
  portrait: LeaderPortrait | null;
}

/**
 * Founder-provided leadership profiles.
 *
 * Names and roles reflect the latest founder-provided list. Board and
 * directorship titles are founder-provided designations and have not been
 * independently verified against statutory corporate records. Proposed board
 * roles, including Jai Surya as proposed Independent Director, are not
 * confirmed legal appointments.
 */
export const LEADERSHIP_PROFILES: LeadershipProfile[] = [
  {
    slug: 'jegatheeshwar',
    name: 'Jegatheeshwar S',
    role: 'Founder & CEO',
    additionalRole: 'Chairman of the Board of Directors',
    governanceNote:
      'Founder-provided role. Directorship status has not been independently verified against statutory records.',
    initials: 'JS',
    summary:
      'Leads ZERO & ONE as Founder & CEO and is identified by the founder as Chairman of the Board of Directors, guiding the company’s multi-product technology direction across software, applications, AI products, LLM solutions, and automation systems.',
    portrait: {
      src: '/images/leadership/jegatheeshwar.jpg',
      alt: 'Jegatheeshwar S, Founder & CEO of Zero & One Tech Solution Pvt., Ltd.',
    },
  },
  {
    slug: 'angel-rubi',
    name: 'Angel Rubi',
    role: 'President & Managing Director',
    governanceNote:
      'Founder-provided role. Directorship status has not been independently verified against statutory records.',
    initials: 'AR',
    summary:
      'Serves as President & Managing Director of ZERO & ONE, supporting organizational direction and the company’s mission to build technology products.',
    portrait: {
      src: '/images/leadership/angel-rubi.jpg',
      alt: 'Angel Rubi, President & Managing Director of Zero & One Tech Solution Pvt., Ltd.',
    },
  },
  {
    slug: 'thanunathan',
    name: 'Thanunathan',
    role: 'Executive Director',
    governanceNote:
      'Founder-provided role. Directorship status has not been independently verified against statutory records.',
    initials: 'T',
    summary:
      'Serves as Executive Director of ZERO & ONE, contributing to company leadership and product initiatives.',
    portrait: null,
  },
  {
    slug: 'mani-bharathi',
    name: 'Mani Bharathi',
    role: 'Non-Executive Director & Chief Strategy Officer',
    governanceNote:
      'Founder-provided role. Directorship status has not been independently verified against statutory records.',
    initials: 'MB',
    summary:
      'Serves as Non-Executive Director & Chief Strategy Officer of ZERO & ONE, contributing to strategy and company direction.',
    portrait: null,
  },
  {
    slug: 'jai-surya',
    name: 'Jai Surya',
    role: 'Chief Technology Officer',
    additionalRole: 'Proposed Independent Director',
    proposedRole: true,
    governanceNote:
      'Proposed board role only; not a confirmed legal appointment.',
    initials: 'JS',
    summary:
      'Serves as Chief Technology Officer of ZERO & ONE, contributing to technology leadership and the advancement of its product initiatives. The Independent Director role is proposed and is not a confirmed legal appointment.',
    portrait: null,
  },
  {
    slug: 'sham-prathick',
    name: 'Sham Prathick',
    role: 'Chief Operating Officer',
    additionalRole: 'Vice Chairman',
    governanceNote:
      'Founder-provided role. Board designation has not been independently verified against statutory records.',
    initials: 'SP',
    summary:
      'Serves as Chief Operating Officer, Vice Chairman of ZERO & ONE, contributing to operational leadership and company direction.',
    portrait: null,
  },
];
