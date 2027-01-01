/**
 * Editorial content for "The Zero & One Gazette" — a ten-page demonstration
 * newsletter. Every factual statement here is drawn from the published
 * ZERO & ONE site content; contact details and social links are injected
 * from site-content.json at render time.
 */

/**
 * Official contact, social and legal details are injected from
 * site-content.json (through getSiteSettings) so the newsletter never
 * hard-codes contact channels that differ from the corporate site.
 */
export interface GazetteSettings {
  legalName: string;
  slogan: string;
  contactEmail?: string;
  contactPhone?: string;
  headquartersLabel?: string;
  socialLinks: Array<{ platform: string; url: string; label?: string }>;
}

export const GAZETTE_ISSUE = {
  name: 'The Zero & One Gazette',
  edition: 'The Build From Zero Edition',
  volume: 'Vol. I — No. 01',
  pages: 10,
  pdfHref: '/downloads/the-zero-and-one-gazette-vol1-no01.pdf',
} as const;

export interface GazettePageMeta {
  number: string;
  label: string;
  subtitle: string;
  railTitle: string;
  kicker: string;
  blurb: string;
}

export const GAZETTE_PAGES: GazettePageMeta[] = [
  {
    number: '01',
    label: 'Front Page',
    subtitle: 'The Lead Dispatch',
    railTitle: 'The Lead Dispatch',
    kicker: 'Cover',
    blurb: 'Engineering the intelligence for a better tomorrow.',
  },
  {
    number: '02',
    label: 'The Institution',
    subtitle: 'Who We Are',
    railTitle: 'The Institution',
    kicker: 'Who We Are',
    blurb: 'An independent, multi-product technology company.',
  },
  {
    number: '03',
    label: 'Five Pillars',
    subtitle: 'A Mindset, A Mission',
    railTitle: 'A Mindset. A Mission.',
    kicker: 'Company Principles',
    blurb: 'Zero. One. Tech. Solution. Mindset.',
  },
  {
    number: '04',
    label: 'Vision & Mission',
    subtitle: 'The Long Horizon',
    railTitle: 'The Long Horizon',
    kicker: 'Long-Term Direction',
    blurb: 'How we research, architect and deliver lasting technology.',
  },
  {
    number: '05',
    label: 'MIRACLE LAMP',
    subtitle: 'The Product Desk',
    railTitle: 'MIRACLE LAMP',
    kicker: 'Product Direction',
    blurb: 'Decision intelligence, in development.',
  },
  {
    number: '06',
    label: 'The Architecture',
    subtitle: 'Four Layers of Clarity',
    railTitle: 'Four Layers of Clarity',
    kicker: 'Inside the Engine',
    blurb: 'A planned analytical core designed for provenance.',
  },
  {
    number: '07',
    label: 'The Workshop',
    subtitle: 'Technology Ecosystem',
    railTitle: 'The Workshop',
    kicker: 'Technology Ecosystem',
    blurb: 'Six technology domains across the product directions.',
  },
  {
    number: '08',
    label: 'Research Journal',
    subtitle: 'Notes from the Frontier',
    railTitle: 'The Research Journal',
    kicker: 'Technical Notes & Inquiry',
    blurb: 'Exploratory technical notes on LLM workflows and decision grounding.',
  },
  {
    number: '09',
    label: 'The Directorate',
    subtitle: 'Leadership & Careers',
    railTitle: 'The Directorate',
    kicker: 'Stewardship & Enquiries',
    blurb: 'Founder-provided leadership and careers enquiries.',
  },
  {
    number: '10',
    label: 'The Last Word',
    subtitle: 'Do or Die',
    railTitle: 'Do or Die.',
    kicker: 'The Last Word',
    blurb: 'Unbreakable commitment to our vision.',
  },
];

export interface GazettePillar {
  numeral: string;
  word: string;
  motto: string;
  description: string;
}

export const PILLARS: GazettePillar[] = [
  {
    numeral: 'I',
    word: 'ZERO',
    motto: 'Build From Zero',
    description: 'The courage to begin.',
  },
  {
    numeral: 'II',
    word: 'ONE',
    motto: 'Be the One in a Million',
    description: 'The ambition to be extraordinary.',
  },
  {
    numeral: 'III',
    word: 'TECH',
    motto: 'Power Through Technology',
    description: 'Empowering technology through intelligence & innovation.',
  },
  {
    numeral: 'IV',
    word: 'SOLUTION',
    motto: 'Solutions for Every Challenge',
    description: 'Turning technology into meaningful answers.',
  },
  {
    numeral: 'V',
    word: 'MINDSET',
    motto: 'Do or Die',
    description: 'Unbreakable commitment to our vision.',
  },
];

export interface GazetteTechnology {
  index: string;
  name: string;
  tagline: string;
  summary: string;
  icon: 'cpu' | 'brain' | 'message' | 'cog' | 'chart' | 'compass';
}

export const TECHNOLOGIES: GazetteTechnology[] = [
  {
    index: 'I',
    name: 'Software Products',
    tagline: 'Build. Scale. Transform.',
    summary:
      'Resilient, modular software foundations engineered from first principles for long-term maintainability.',
    icon: 'cpu',
  },
  {
    index: 'II',
    name: 'Artificial Intelligence',
    tagline: 'Think Deeper.',
    summary:
      'Exploratory machine intelligence focused on interpretable reasoning, evaluation, and practical product integration.',
    icon: 'brain',
  },
  {
    index: 'III',
    name: 'Large Language Models',
    tagline: 'Understand More.',
    summary:
      'Language systems, retrieval-assisted synthesis, and governed tool workflows explored as product capabilities.',
    icon: 'message',
  },
  {
    index: 'IV',
    name: 'Intelligent Automation',
    tagline: 'Achieve More.',
    summary:
      'Operational workflow automation exploring deterministic orchestration, human-in-the-loop approval, and exception handling.',
    icon: 'cog',
  },
  {
    index: 'V',
    name: 'FinTech & Decision Intelligence',
    tagline: 'Decide Smarter.',
    summary:
      'Decision-intelligence focus spanning market analysis, scenario modeling, risk management, and paper-trading/testing.',
    icon: 'chart',
  },
  {
    index: 'VI',
    name: 'Research & Development',
    tagline: 'Beyond What Exists.',
    summary:
      'Exploratory technology research and early product incubation across software, AI, LLM, automation, and decision intelligence.',
    icon: 'compass',
  },
];

export interface GazetteLayer {
  number: string;
  name: string;
  description: string;
}

export const PRODUCT_LAYERS: GazetteLayer[] = [
  {
    number: '01',
    name: 'Signal Ingestion & Normalization',
    description:
      'Planned data validation and schema alignment layer for heterogeneous historical, live, and institutional inputs.',
  },
  {
    number: '02',
    name: 'Quantitative & Risk Kernel',
    description:
      'Planned analytical compute layer for scenario evaluation, risk decomposition, and paper-trading tests.',
  },
  {
    number: '03',
    name: 'Reasoning & Synthesis Engine',
    description:
      'Grounded synthesis layer intended to translate structured signals into clear analytical narratives.',
  },
  {
    number: '04',
    name: 'Governance & Decision Interface',
    description:
      'Planned interface layer for human review, role-based permissions, and traceable decision records.',
  },
];

export const PRODUCT_INTENTS = [
  {
    title: 'Structured Market Analysis',
    description:
      'Explores historical and live market data, structural indicators, and analytical context in a unified workspace (in development).',
  },
  {
    title: 'Risk Management',
    description:
      'Intended to surface exposure sensitivities, scenario boundaries, and risk considerations transparently.',
  },
  {
    title: 'Decision Support & Provenance',
    description:
      'Designed to keep analytical signals traceable to underlying inputs, assumptions, and model states.',
  },
];

export interface GazettePaper {
  number: string;
  field: string;
  title: string;
  group: string;
  role: string;
  abstract: string;
  excerpt: string;
  href: string;
}

export const RESEARCH_PAPERS: GazettePaper[] = [
  {
    number: 'Note I',
    field: 'LLM Systems Engineering',
    title: 'Constrained Tool Interfaces for Auditable Large Language Model Workflows',
    group: 'ZERO & ONE Applied AI Group',
    role: 'LLM Systems Engineering',
    abstract:
      'Technical note exploring schema-validated execution boundaries, deterministic state transitions, and audit logging considerations for LLM workflows.',
    excerpt:
      'Large language model workflows benefit from predictable execution boundaries. This working note examines schema-validated tool execution, permission-aware design, and audit logging as exploratory considerations rather than verified capabilities.',
    href: '/research/constrained-tool-interfaces-auditable-llms',
  },
  {
    number: 'Note II',
    field: 'Decision Intelligence',
    title: 'Epistemic Grounding in Multi-Agent Decision Intelligence Architectures',
    group: 'ZERO & ONE Research Group',
    role: 'Decision Intelligence Lab',
    abstract:
      'Technical note examining separation of deterministic quantitative risk kernels from probabilistic language synthesis to support provenance under uncertainty.',
    excerpt:
      'Modern decision support platforms increasingly combine statistical forecasting with large language models. Without strict architectural separation, generative fluency can obscure numerical uncertainty.',
    href: '/research/epistemic-grounding-decision-intelligence',
  },
];

export const RESEARCH_FIELDS = [
  'Artificial Intelligence',
  'LLM Research',
  'Software Engineering',
  'Intelligent Automation',
  'Decision Intelligence',
  'Emerging Technologies',
];

export interface GazetteLeader {
  initials: string;
  name: string;
  role: string;
  description: string;
}

export const LEADERS: GazetteLeader[] = [
  {
    initials: 'JS',
    name: 'Jegatheeshwar S',
    role: 'Founder, Chief Executive Officer & Chairman',
    description:
      'Leads ZERO & ONE as Founder, Chief Executive Officer & Chairman, guiding the company’s product direction and long-term development.',
  },
  {
    initials: 'HM',
    name: 'Hema Sri M',
    role: 'Co-Founder, Chief Financial Officer & Vice Chairman',
    description:
      'Serves as Co-Founder, Chief Financial Officer & Vice Chairman, contributing to company direction and governance.',
  },
  {
    initials: 'AR',
    name: 'Angel Rubi A',
    role: 'Managing Director',
    description:
      'Serves as Managing Director, supporting organizational direction and the company’s mission to build technology products.',
  },
  {
    initials: 'TK',
    name: 'Thanunadhan K',
    role: 'Executive Director',
    description:
      'Serves as Executive Director of ZERO & ONE, contributing to company leadership and product initiatives.',
  },
  {
    initials: 'MB',
    name: 'Mani Bharthi P',
    role: 'Chief Strategy Officer & Non-Executive Director',
    description:
      'Serves as Chief Strategy Officer & Non-Executive Director, contributing to strategy, governance and company direction.',
  },
  {
    initials: 'JS',
    name: 'Jai Surya S',
    role: 'Chief Technical Officer & Independent Director',
    description:
      'Serves as Chief Technical Officer & Independent Director, contributing to technology leadership and product engineering.',
  },
  {
    initials: 'SP',
    name: 'Sham Prathik T',
    role: 'Chief Operating Officer & Director – Operations',
    description:
      'Serves as Chief Operating Officer & Director – Operations, contributing to operational leadership and company execution.',
  },
];

export interface GazetteRole {
  title: string;
  department: string;
  location: string;
  type: string;
  summary: string;
  href: string;
}

export const OPEN_ROLES: GazetteRole[] = [];
