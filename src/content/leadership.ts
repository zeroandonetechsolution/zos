export interface LeaderPortrait {
  /** Public path, e.g. /images/leadership/jegatheeshwar.jpg */
  src: string;
  alt: string;
}

export interface LeadershipProfile {
  slug: string;
  name: string;
  /** Founder-provided executive or leadership role. */
  role: string;
  initials: string;
  /** Approved profile copy. Do not add qualifications, achievements or invented claims. */
  summary: string;
  /** Governance clarification displayed with the profile. */
  governanceNote?: string;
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
 * Only the names and roles supplied for this reconstruction are published.
 * Executive titles are founder-provided; statutory board appointments and
 * directorships are separate and have not been independently verified.
 */
export const LEADERSHIP_PROFILES: LeadershipProfile[] = [
  {
    slug: 'jegatheeshwar',
    name: 'Jegatheeshwar S',
    role: 'Founder & Chief Executive Officer',
    governanceNote:
      'Founder-provided executive title. Statutory appointments are separate and have not been independently verified.',
    initials: 'JS',
    summary:
      'Leads ZERO & ONE as Founder and Chief Executive Officer, guiding the company’s product direction and long-term development.',
    portrait: {
      src: '/images/leadership/jegatheeshwar.jpg',
      alt: 'Jegatheeshwar S, Founder & Chief Executive Officer of ZERO & ONE',
    },
  },
  {
    slug: 'angel-rubi',
    name: 'Angel Rubi A',
    role: 'President & Managing Director',
    governanceNote:
      'Founder-provided executive title. Statutory appointments are separate and have not been independently verified.',
    initials: 'AR',
    summary:
      'Serves as President and Managing Director, contributing to organisational direction and the company’s product mission.',
    portrait: {
      src: '/images/leadership/angel-rubi.jpg',
      alt: 'Angel Rubi A, President & Managing Director of ZERO & ONE',
    },
  },
  {
    slug: 'thanunadhan-k',
    name: 'Thanunadhan K',
    role: 'Director',
    governanceNote:
      'Founder-provided leadership title. This does not assert a statutory board appointment or directorship verified against corporate records.',
    initials: 'TK',
    summary:
      'Serves as Director of ZERO & ONE, contributing to company leadership and product initiatives.',
    portrait: {
      src: '/images/leadership/thanunadhan-k-portrait.jpg',
      alt: 'Thanunadhan K, Director of ZERO & ONE',
    },
  },
  {
    slug: 'mani-bharathi',
    name: 'Mani Bharathi P',
    role: 'Chief Strategy Officer & Non-Executive Director',
    governanceNote:
      'Founder-confirmed role as Chief Strategy Officer and Non-Executive Director.',
    initials: 'MB',
    summary:
      'Serves as Chief Strategy Officer and Non-Executive Director, contributing to strategy, governance and company direction.',
    portrait: {
      src: '/images/leadership/mani-bharathi-portrait.jpg',
      alt: 'Mani Bharathi P, Chief Strategy Officer & Non-Executive Director of ZERO & ONE',
    },
  },
  {
    slug: 'jai-surya',
    name: 'Jai Surya S',
    role: 'Chief Technology Officer',
    governanceNote:
      'Founder-provided executive title. Statutory appointments are separate and have not been independently verified.',
    initials: 'JS',
    summary:
      'Serves as Chief Technology Officer, contributing to technology leadership and product engineering.',
    portrait: null,
  },
  {
    slug: 'sham-prathick',
    name: 'Sham Prathik T',
    role: 'Chief Operating Officer',
    governanceNote:
      'Founder-provided executive title. Statutory appointments are separate and have not been independently verified.',
    initials: 'SP',
    summary:
      'Serves as Chief Operating Officer, contributing to operational leadership and company execution.',
    portrait: null,
  },
];
