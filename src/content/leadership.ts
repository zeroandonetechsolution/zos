export interface LeaderPortrait {
  /** Public path, e.g. /images/leadership/jegatheeshwar.jpg */
  src: string;
  alt: string;
}

export interface LeaderSlogan {
  /** Founder-provided personal slogan or quote. */
  quote: string;
  /** Attribution line shown beneath the quote. */
  attribution: string;
}

export interface LeadershipProfile {
  slug: string;
  name: string;
  /** Founder-provided proposed corporate designation. */
  role: string;
  initials: string;
  /** Approved profile copy. Do not add qualifications, achievements or invented claims. */
  summary: string;
  /** Governance clarification displayed with the profile. */
  governanceNote?: string;
  /** Founder-provided personal slogan. Falls back to the brand motto when omitted. */
  slogan?: LeaderSlogan;
  /**
   * Authentic, approved portrait only.
   *
   * Set this to the real photograph once supplied. Until then the page renders
   * a typographic portrait plate rather than a substitute or generated person.
   */
  portrait: LeaderPortrait | null;
}

/**
 * Founder-provided leadership profiles and proposed corporate designations.
 *
 * Only the names, board positions and executive roles supplied by the founder
 * are published. Board and statutory appointments are proposed founder-provided
 * designations and have not been independently verified against corporate records.
 */
export const LEADERSHIP_PROFILES: LeadershipProfile[] = [
  {
    slug: 'jegatheeshwar',
    name: 'Jegatheeshwar S',
    role: 'Founder, Chief Executive Officer & Chairman',
    governanceNote:
      'Founder-provided proposed designation; board and statutory appointments have not been independently verified against corporate records.',
    initials: 'JS',
    summary:
      'Leads ZERO & ONE as Founder, Chief Executive Officer & Chairman, guiding the company’s product direction and long-term development.',
    slogan: {
      quote: 'My Enemies Are Many, My Equals Are None.',
      attribution: 'Napoleon Bonaparte - Jegatheeshwar S',
    },
    portrait: {
      src: '/images/leadership/jegatheeshwar.jpg',
      alt: 'Jegatheeshwar S, Founder, Chief Executive Officer & Chairman of ZERO & ONE',
    },
  },
  {
    slug: 'hema-sri',
    name: 'Hema Sri M',
    role: 'Co-Founder, Chief Financial Officer & Vice Chairman',
    governanceNote:
      'Founder-provided proposed designation; board and statutory appointments have not been independently verified against corporate records.',
    initials: 'HM',
    summary:
      'Serves as Co-Founder, Chief Financial Officer & Vice Chairman, contributing to company direction and governance.',
    slogan: {
      quote: 'Hustle Like a Queen, Rule Like a Boss.',
      attribution: '-Hema Sri',
    },
    portrait: {
      src: '/images/leadership/hema-sri.jpg',
      alt: 'Hema Sri M, Co-Founder, Chief Financial Officer & Vice Chairman of ZERO & ONE',
    },
  },
  {
    slug: 'angel-rubi',
    name: 'Angel Rubi A',
    role: 'Managing Director',
    governanceNote:
      'Founder-provided proposed designation; board and statutory appointments have not been independently verified against corporate records.',
    initials: 'AR',
    summary:
      'Serves as Managing Director, contributing to organisational direction and the company’s product mission.',
    portrait: {
      src: '/images/leadership/angel-rubi.jpg',
      alt: 'Angel Rubi A, Managing Director of ZERO & ONE',
    },
  },
  {
    slug: 'thanunadhan-k',
    name: 'Thanunadhan K',
    role: 'Executive Director',
    governanceNote:
      'Founder-provided proposed designation; board and statutory appointments have not been independently verified against corporate records.',
    initials: 'TK',
    summary:
      'Serves as Executive Director of ZERO & ONE, contributing to company leadership and product initiatives.',
    slogan: {
      quote: 'Wisdom lies in discerning the true nature of things.',
      attribution: 'Thiruvalluvar - Thanunadhan K',
    },
    portrait: {
      src: '/images/leadership/thanunadhan-k-portrait.jpg',
      alt: 'Thanunadhan K, Executive Director of ZERO & ONE',
    },
  },
  {
    slug: 'mani-bharathi',
    name: 'Mani Bharthi P',
    role: 'Chief Strategy Officer & Non-Executive Director',
    governanceNote:
      'Founder-provided proposed designation; board and statutory appointments have not been independently verified against corporate records.',
    initials: 'MB',
    summary:
      'Serves as Chief Strategy Officer & Non-Executive Director, contributing to strategy, governance and company direction.',
    slogan: {
      quote:
        'Beloved, let us love one another, for love is from God, and whoever loves has been born of God and knows God.',
      attribution: 'John 4:7 - Mani Bharthi P',
    },
    portrait: {
      src: '/images/leadership/mani-bharathi-portrait.jpg',
      alt: 'Mani Bharthi P, Chief Strategy Officer & Non-Executive Director of ZERO & ONE',
    },
  },
  {
    slug: 'jai-surya',
    name: 'Jai Surya S',
    role: 'Chief Technical Officer & Independent Director',
    governanceNote:
      'Founder-provided proposed designation; the Independent Director role and other board or statutory appointments have not been independently verified against corporate records.',
    initials: 'JS',
    summary:
      'Serves as Chief Technical Officer & Independent Director, contributing to technology leadership and product engineering.',
    portrait: null,
  },
  {
    slug: 'sham-prathick',
    name: 'Sham Prathik T',
    role: 'Chief Operating Officer & Director – Operations',
    governanceNote:
      'Founder-provided proposed designation; board and statutory appointments have not been independently verified against corporate records.',
    initials: 'SP',
    summary:
      'Serves as Chief Operating Officer & Director – Operations, contributing to operational leadership and company execution.',
    portrait: null,
  },
];
