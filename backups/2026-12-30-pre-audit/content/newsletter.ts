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
    blurb: 'An independent, product-based technology company.',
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
    kicker: 'Flagship Product',
    blurb: 'Decision intelligence for complex financial decisions.',
  },
  {
    number: '06',
    label: 'The Architecture',
    subtitle: 'Four Layers of Clarity',
    railTitle: 'Four Layers of Clarity',
    kicker: 'Inside the Engine',
    blurb: 'A decoupled analytical core built for provenance.',
  },
  {
    number: '07',
    label: 'The Workshop',
    subtitle: 'Technology Ecosystem',
    railTitle: 'The Workshop',
    kicker: 'Technology Ecosystem',
    blurb: 'Six disciplines beneath one product ecosystem.',
  },
  {
    number: '08',
    label: 'Research Journal',
    subtitle: 'Notes from the Frontier',
    railTitle: 'The Research Journal',
    kicker: 'Publications & Inquiry',
    blurb: 'Auditable LLM workflows and epistemic grounding.',
  },
  {
    number: '09',
    label: 'The Directorate',
    subtitle: 'Leadership & Careers',
    railTitle: 'The Directorate',
    kicker: 'Stewardship & Opportunity',
    blurb: 'The leadership team and open roles at the workshop.',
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
      'Resilient, modular software platforms engineered from first principles for institutional longevity and global scale.',
    icon: 'cpu',
  },
  {
    index: 'II',
    name: 'Artificial Intelligence',
    tagline: 'Think Deeper.',
    summary:
      'Domain-grounded machine intelligence built for verifiable reasoning, interpretability, and real-world operational rigor.',
    icon: 'brain',
  },
  {
    index: 'III',
    name: 'Large Language Models',
    tagline: 'Understand More.',
    summary:
      'Specialized language systems, retrieval-augmented synthesis, and governed agentic workflows engineered for precision.',
    icon: 'message',
  },
  {
    index: 'IV',
    name: 'Intelligent Automation',
    tagline: 'Achieve More.',
    summary:
      'Autonomous yet accountable operational workflows bridging deterministic orchestration and adaptive intelligence.',
    icon: 'cog',
  },
  {
    index: 'V',
    name: 'FinTech & Decision Intelligence',
    tagline: 'Decide Smarter.',
    summary:
      'Analytical platforms unifying market structure, scenario modeling, and disciplined risk governance.',
    icon: 'chart',
  },
  {
    index: 'VI',
    name: 'Research & Development',
    tagline: 'Beyond What Exists.',
    summary:
      'Independent long-horizon inquiry exploring foundational algorithms, reasoning architectures, and next-generation systems.',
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
      'Deterministic data validation and schema alignment layer for heterogeneous market and institutional inputs.',
  },
  {
    number: '02',
    name: 'Quantitative & Risk Kernel',
    description:
      'Isolated analytical compute layer designed for scenario evaluation and risk decomposition.',
  },
  {
    number: '03',
    name: 'Reasoning & Synthesis Engine',
    description:
      'Grounded intelligence layer translating structured signals into clear analytical narratives.',
  },
  {
    number: '04',
    name: 'Governance & Decision Interface',
    description:
      'High-clarity operator console built with role-based permissions and chronological audit logs.',
  },
];

export const PRODUCT_INTENTS = [
  {
    title: 'Structured Market Analysis',
    description:
      'Synthesizes multi-dimensional market context and structural indicators into a coherent analytical workspace (under active engineering).',
  },
  {
    title: 'Risk Management Architecture',
    description:
      'Designed to surface exposure sensitivities, correlation shifts, and scenario boundaries transparently.',
  },
  {
    title: 'Decision Provenance',
    description:
      'Every analytical signal is intended to remain traceable to underlying inputs, assumptions, and model states.',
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
    number: 'Paper I',
    field: 'LLM Systems Engineering',
    title: 'Constrained Tool Interfaces for Auditable Large Language Model Workflows',
    group: 'ZERO & ONE Applied AI Group',
    role: 'LLM Systems Engineering',
    abstract:
      'Investigating schema-validated execution boundaries, deterministic state transitions, and cryptographic audit logging for enterprise LLM orchestration.',
    excerpt:
      'Deploying large language models within institutional environments requires predictability. By binding tool execution to strict Zod-validated schemas, role-enforced permission matrices, and immutable audit records, organizations gain synthesis speed without sacrificing operational governance.',
    href: '/research/constrained-tool-interfaces-auditable-llms',
  },
  {
    number: 'Paper II',
    field: 'Decision Intelligence',
    title: 'Epistemic Grounding in Multi-Agent Decision Intelligence Architectures',
    group: 'ZERO & ONE Research Group',
    role: 'Decision Intelligence Lab',
    abstract:
      'An architectural examination of separating deterministic quantitative risk kernels from probabilistic language synthesis so analytical platforms maintain full provenance under uncertainty.',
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
    initials: 'J',
    name: 'Jegatheeshwar',
    role: 'Founder & CEO',
    description:
      'Leads ZERO & ONE as Founder & CEO, guiding the company’s product-based technology vision across software products, AI products, LLM solutions, technology platforms, and intelligent automation systems.',
  },
  {
    initials: 'AR',
    name: 'Angel Rubi',
    role: 'Managing Director',
    description:
      'Serves as Managing Director (MD) of ZERO & ONE, supporting organizational direction and the company’s mission to build impactful digital technology products.',
  },
  {
    initials: 'JS',
    name: 'Jai Surya',
    role: 'Chief Technical Officer',
    description:
      'Serves as Chief Technical Officer (CTO) of ZERO & ONE, contributing to technology leadership and the advancement of its product-based technology initiatives.',
  },
  {
    initials: 'SP',
    name: 'Sham Prathik',
    role: 'Chief Operating Officer',
    description:
      'Serves as Chief Operating Officer (COO) of ZERO & ONE, contributing to operational leadership and the advancement of its product-based technology initiatives.',
  },
  {
    initials: 'T',
    name: 'Thanunathan',
    role: 'Director',
    description:
      'Serves as Director of ZERO & ONE, contributing to company leadership and the advancement of its product-based technology initiatives.',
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

export const OPEN_ROLES: GazetteRole[] = [
  {
    title: 'Applied AI & Decision Intelligence Engineer',
    department: 'Research & Intelligence',
    location: 'Remote / Hybrid',
    type: 'Full-time',
    summary:
      'Build provenance-grounded LLM pipelines and quantitative risk evaluation modules contributing to MIRACLE LAMP and future platforms.',
    href: '/careers/applied-ai-decision-intelligence-engineer',
  },
  {
    title: 'Principal Systems & Full-Stack Architect',
    department: 'Core Platform Engineering',
    location: 'Remote / Hybrid',
    type: 'Full-time',
    summary:
      'Architect modular TypeScript, Next.js, and PostgreSQL platforms supporting ZERO & ONE’s product-based technology ecosystem.',
    href: '/careers/principal-systems-full-stack-architect',
  },
];
