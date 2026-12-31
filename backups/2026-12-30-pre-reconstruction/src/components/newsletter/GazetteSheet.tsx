import type { ReactNode } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  Cog,
  Compass,
  Cpu,
  MessageSquare,
  TrendingUp,
} from 'lucide-react';
import {
  GAZETTE_ISSUE,
  GAZETTE_PAGES,
  LEADERS,
  OPEN_ROLES,
  PILLARS,
  PRODUCT_INTENTS,
  PRODUCT_LAYERS,
  RESEARCH_FIELDS,
  RESEARCH_PAPERS,
  TECHNOLOGIES,
  type GazetteSettings,
  type GazetteTechnology,
} from '@/content/newsletter';
import {
  GazetteFleuron,
  GazetteFlourish,
  GazetteLampArt,
  GazetteSeal,
  GazetteStar,
  GazetteSunburst,
} from './GazetteArt';

export type PageNavigate = (index: number) => void;

interface SheetProps {
  pageIndex: number;
  settings: GazetteSettings;
  onNavigate?: PageNavigate;
}

/* ------------------------------- primitives ------------------------------ */

function PageHead({ section, page }: { section: string; page: string }) {
  return (
    <header className="gz-page-head">
      <span className="gz-page-head-brand">The Zero &amp; One Gazette</span>
      <span className="gz-page-head-section">{section}</span>
      <span className="gz-page-head-num">Page {page}</span>
    </header>
  );
}

function PageFoot({ page }: { page: string }) {
  return (
    <footer className="gz-page-foot">
      <span className="gz-page-foot-legal">Zero &amp; One Tech Solution Pvt., Ltd.</span>
      <GazetteFleuron className="gz-page-foot-fleuron" />
      <span className="gz-page-foot-slogan">Build From Zero, Powered By Innovation.</span>
      <span className="gz-page-foot-num">{page}</span>
    </footer>
  );
}

function PageRef({
  to,
  onNavigate,
  className = '',
  children,
}: {
  to: number;
  onNavigate?: PageNavigate;
  className?: string;
  children: ReactNode;
}) {
  if (!onNavigate) {
    return <span className={`${className} gz-page-ref-static`}>{children}</span>;
  }
  return (
    <button
      type="button"
      className={`${className} gz-page-ref-btn`}
      onClick={() => onNavigate(to)}
    >
      {children}
    </button>
  );
}

function TechIcon({ icon }: { icon: GazetteTechnology['icon'] }) {
  const common = { size: 22, strokeWidth: 1.5, 'aria-hidden': true } as const;
  switch (icon) {
    case 'cpu':
      return <Cpu {...common} />;
    case 'brain':
      return <Brain {...common} />;
    case 'message':
      return <MessageSquare {...common} />;
    case 'cog':
      return <Cog {...common} />;
    case 'chart':
      return <TrendingUp {...common} />;
    case 'compass':
    default:
      return <Compass {...common} />;
  }
}

function telHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

/* --------------------------------- page 01 -------------------------------- */

const COVER_TEASERS = [
  {
    to: 1,
    number: '02',
    title: 'The Institution',
    text: 'Who we are, and why we build from zero.',
  },
  {
    to: 2,
    number: '03',
    title: 'Five Pillars',
    text: 'A mindset. A mission. A movement.',
  },
  {
    to: 4,
    number: '05',
    title: 'MIRACLE LAMP',
    text: 'Decision intelligence, in development.',
  },
  {
    to: 9,
    number: '10',
    title: 'The Last Word',
    text: 'A closing commitment: Do or Die.',
  },
];

function CoverPage({ onNavigate }: { onNavigate?: PageNavigate }) {
  return (
    <article
      className="gz-sheet gz-sheet-cover"
      aria-label="The Zero & One Gazette — Front Page"
    >
      <div className="gz-cover-topline">
        <span>Vol. I — No. 01</span>
        <span className="gz-cover-topline-mid">A demonstration edition</span>
        <span>Ten pages · Price: Curiosity</span>
      </div>

      <h1 className="gz-masthead">
        <span className="gz-masthead-over">The Zero &amp; One</span>
        <span className="gz-masthead-row">
          <GazetteFlourish className="gz-masthead-flourish gz-masthead-flourish-left" />
          <span className="gz-masthead-word">Gazette</span>
          <GazetteFlourish className="gz-masthead-flourish gz-masthead-flourish-right" />
        </span>
        <span className="gz-masthead-sub">
          A journal of technology, research &amp; first principles
        </span>
      </h1>

      <div className="gz-double-rule gz-cover-rule" aria-hidden="true" />

      <div className="gz-cover-banner">
        <span>The Build From Zero Edition</span>
        <GazetteStar className="gz-cover-banner-star" />
        <span>Build From Zero, Powered By Innovation.</span>
      </div>

      <div className="gz-cover-lead">
        <div className="gz-cover-copy">
          <div className="gz-cover-kicker-row">
            <span className="gz-kicker">The Lead Dispatch</span>
            <span className="gz-cover-kicker-line" aria-hidden="true" />
            <span className="gz-type-label">Founded on inquiry</span>
          </div>
          <h2 className="gz-cover-headline">
            Engineering the Intelligence for a Better Tomorrow.
          </h2>
          <p className="gz-cover-deck">
            Inside the independent, multi-product technology company developing
            software, artificial intelligence, large language models and
            intelligent automation from first principles.
          </p>
          <div className="gz-cover-prose gz-prose">
            <p>
              ZERO &amp; ONE is an independent, multi-product technology
              company developing software, applications, AI products, LLM
              solutions, automation systems and digital platforms.
            </p>
            <p>
              This ten-page gazette is a <em>demonstration edition</em>—a
              vintage tour of the ideas, principles and platforms taking shape
              inside Zero &amp; One Tech Solution Pvt., Ltd.
            </p>
          </div>
          <figure className="gz-cover-epigraph">
            <GazetteStar className="gz-cover-epigraph-star" />
            <blockquote>
              “Every meaningful system begins at zero—with an unanswered
              question and the discipline to examine assumptions from the
              ground up.”
            </blockquote>
            <figcaption>From Our Story · ZERO &amp; ONE</figcaption>
          </figure>
        </div>

        <figure className="gz-cover-figure">
          <div className="gz-cover-plate">
            <img
              src="/images/institutional-inquiry.jpg"
              alt="Vintage engraving of an inquirer at a telescope beneath an observatory window"
              width={1400}
              height={1400}
              loading="eager"
              decoding="async"
            />
            <span className="gz-cover-plate-grain" aria-hidden="true" />
          </div>
          <figcaption className="gz-cover-caption">
            <span className="gz-cap-number">Plate I.</span>
            <span className="gz-cap-text">
              The Inquiry Room — <em>Question. Explore. Discover.</em>
            </span>
          </figcaption>
          <GazetteSeal uid="gz-cover" className="gz-cover-seal" />
          <div className="gz-stamp gz-cover-stamp" aria-hidden="true">
            Demo Edition
            <span>Ten Pages</span>
          </div>
        </figure>
      </div>

      <section className="gz-cover-inside" aria-label="Inside this edition">
        <div className="gz-cover-inside-head">
          <span className="gz-smallcaps">Inside This Edition</span>
          <span className="gz-inside-rule" aria-hidden="true" />
          <span className="gz-type-label">Ten sheets · One issue</span>
        </div>
        <div className="gz-inside-grid">
          {COVER_TEASERS.map((item) => (
            <PageRef
              key={item.number}
              to={item.to}
              onNavigate={onNavigate}
              className="gz-inside-item"
            >
              <span className="gz-inside-num">{item.number}</span>
              <span className="gz-inside-copy">
                <span className="gz-inside-title">{item.title}</span>
                <span className="gz-inside-text">{item.text}</span>
              </span>
              <ArrowRight className="gz-inside-arrow" size={14} aria-hidden="true" />
            </PageRef>
          ))}
        </div>
      </section>

      <footer className="gz-page-foot gz-cover-foot">
        <span className="gz-page-foot-legal">{GAZETTE_ISSUE.name}</span>
        <GazetteFleuron className="gz-page-foot-fleuron" />
        <span className="gz-page-foot-slogan">
          A ten-page demonstration edition · Zero &amp; One Tech Solution Pvt.,
          Ltd.
        </span>
        <span className="gz-page-foot-num">01</span>
      </footer>
    </article>
  );
}

/* --------------------------------- page 02 -------------------------------- */

function InstitutionPage({
  settings,
  onNavigate,
}: {
  settings: GazetteSettings;
  onNavigate?: PageNavigate;
}) {
  const hq = settings.headquartersLabel || 'Independent Multi-Product Technology Company';

  return (
    <article
      className="gz-sheet gz-sheet-interior"
      aria-label="The Institution — Who We Are"
    >
      <PageHead section="The Institution" page="02" />
      <div className="gz-page-body">
        <header className="gz-title-block">
          <span className="gz-kicker">Who We Are</span>
          <h2 className="gz-page-title">
            An Independent Multi-Product Technology Company.
          </h2>
          <p className="gz-deck">
            ZERO &amp; ONE develops software, applications, AI products, LLM
            solutions, automation systems, and digital platforms. Its product
            directions are shared with transparent lifecycle labels.
          </p>
        </header>

        <div className="gz-inst-grid">
          <div className="gz-inst-col gz-prose">
            <p className="gz-dropcap">
              ZERO &amp; ONE was conceived with a singular institutional
              conviction: enduring technology is not assembled from fleeting
              trends—it is engineered from zero with rigor, independence, and
              clarity of purpose.
            </p>
            <p>
              ZERO &amp; ONE develops multiple product directions spanning
              foundational software, applications, applied artificial
              intelligence, large language models, intelligent automation, and
              decision intelligence. Product concepts are not presented as
              launched unless verified.
            </p>
            <div className="gz-story-aside">
              <span className="gz-smallcaps">Question. Explore. Discover.</span>
              <p>
                Every meaningful system begins at zero—with an unanswered
                question and the discipline to examine assumptions from the
                ground up.
              </p>
            </div>
          </div>

          <div className="gz-inst-col gz-prose">
            <div className="gz-subhead">
              <span className="gz-subhead-num">II</span>
              <h3>Our Story</h3>
            </div>
            <p>
              Zero &amp; One Tech Solution Pvt., Ltd. was established to build
              and own technology products—software, applications, AI products,
              LLM solutions, automation systems, and digital platforms.
            </p>
            <p>
              Rather than chasing short-term trends or superficial hype, our
              focus remains anchored in creating proprietary systems where
              precision engineering and human insight converge.
            </p>
            <div className="gz-inst-footnote">
              <GazetteStar className="gz-inst-footnote-star" />
              <span>
                Independent by conviction. Multi-product by design.
              </span>
            </div>
          </div>

          <aside className="gz-ledger" aria-label="The institution at a glance">
            <div className="gz-ledger-head">
              <span className="gz-smallcaps">The Institution at a Glance</span>
              <GazetteStar className="gz-ledger-star" />
            </div>
            <dl>
              <div>
                <dt>Brand Name</dt>
                <dd>ZERO &amp; ONE</dd>
              </div>
              <div>
                <dt>Legal Entity</dt>
                <dd>{settings.legalName}</dd>
              </div>
              <div>
                <dt>Official Slogan</dt>
                <dd className="gz-ledger-italic">{settings.slogan}</dd>
              </div>
              <div>
                <dt>Business Identity</dt>
                <dd>Independent Multi-Product Technology Company</dd>
              </div>
              <div>
                <dt>Company</dt>
                <dd>{hq}</dd>
              </div>
              <div>
                <dt>Product Directions</dt>
                <dd>
                  MIRACLE LAMP <span className="gz-ledger-tag">In Development</span>
                  <br />
                  HUMANITY LINK <span className="gz-ledger-tag">Planned</span>
                  <br />
                  ZERO &amp; ONE PLANNER &amp; MONITOR{' '}
                  <span className="gz-ledger-tag">Planned</span>
                </dd>
              </div>
              {settings.contactEmail ? (
                <div>
                  <dt>Institutional Desk</dt>
                  <dd>
                    <a href={`mailto:${settings.contactEmail}`}>
                      {settings.contactEmail}
                    </a>
                  </dd>
                </div>
              ) : null}
            </dl>
            <div className="gz-ledger-seal-row">
              <GazetteSeal uid="gz-page-two" className="gz-ledger-seal" />
              <PageRef
                to={3}
                onNavigate={onNavigate}
                className="gz-ledger-next gz-inline-ref"
              >
                Read our principles <ArrowRight size={13} aria-hidden="true" />
              </PageRef>
            </div>
          </aside>
        </div>

        <div className="gz-domain-strip" aria-label="Core domains">
          <span className="gz-domain-label">What We Build</span>
          <ul>
            <li>Software &amp; Applications</li>
            <li>AI Products</li>
            <li>LLM Solutions</li>
            <li>Automation Systems</li>
            <li>Digital Platforms</li>
            <li>Decision Intelligence</li>
            <li>Technology R&amp;D</li>
          </ul>
        </div>

        <figure className="gz-pullquote">
          <blockquote>
            “Enduring technology is not assembled from fleeting trends—it is
            engineered from zero.”
          </blockquote>
          <figcaption>— ZERO &amp; ONE · Who We Are</figcaption>
        </figure>
      </div>
      <PageFoot page="02" />
    </article>
  );
}

/* --------------------------------- page 03 -------------------------------- */

function PillarsPage({ onNavigate }: { onNavigate?: PageNavigate }) {
  return (
    <article
      className="gz-sheet gz-sheet-interior gz-sheet-pillars"
      aria-label="Five Pillars — Company Principles"
    >
      <PageHead section="Five Pillars" page="03" />
      <div className="gz-page-body">
        <header className="gz-title-row">
          <div className="gz-title-row-main">
            <span className="gz-kicker">Company Principles</span>
            <h2 className="gz-page-title">A Mindset. A Mission. A Movement.</h2>
          </div>
          <p className="gz-title-aside">
            Five principles shaping how we build from zero, power through
            technology, and turn commitment into meaningful answers.
          </p>
        </header>

        <div className="gz-pillar-grid">
          {PILLARS.map((pillar) => {
            const dark = pillar.word === 'MINDSET';
            return (
              <section
                key={pillar.word}
                className={`gz-pillar${dark ? ' gz-pillar-dark' : ''}`}
                data-numeral={pillar.numeral}
                aria-label={`${pillar.word} — ${pillar.motto}`}
              >
                <div className="gz-pillar-top">
                  <span className="gz-pillar-num">{pillar.numeral}</span>
                  <GazetteStar className="gz-pillar-star" />
                </div>
                <h3 className="gz-pillar-word">{pillar.word}</h3>
                <div className="gz-pillar-motto">{pillar.motto}</div>
                <div className="gz-pillar-rule" aria-hidden="true" />
                <p className="gz-pillar-desc">{pillar.description}</p>
                <span className="gz-pillar-foot" aria-hidden="true">
                  {pillar.numeral} / V
                </span>
              </section>
            );
          })}
        </div>

        <section className="gz-manifesto" aria-label="The five principles">
          <span className="gz-manifesto-kicker">The Standard</span>
          <p className="gz-manifesto-words">
            Zero. One. Tech. Solution. <em>Mindset.</em>
          </p>
          <p className="gz-manifesto-note">
            Five words. Five commitments. One standard for every product we
            engineer.
          </p>
        </section>

        <div className="gz-pillars-bottom">
          <span className="gz-smallcaps">
            Five principles · One standard
          </span>
          <PageRef to={3} onNavigate={onNavigate} className="gz-inline-ref">
            Turn to Vision &amp; Mission <ArrowRight size={13} aria-hidden="true" />
          </PageRef>
        </div>
      </div>
      <PageFoot page="03" />
    </article>
  );
}

/* --------------------------------- page 04 -------------------------------- */

function VisionPage({ onNavigate }: { onNavigate?: PageNavigate }) {
  return (
    <article
      className="gz-sheet gz-sheet-interior gz-sheet-vision"
      aria-label="Vision and Mission — The Long Horizon"
    >
      <PageHead section="Vision &amp; Mission" page="04" />
      <div className="gz-page-body">
        <header className="gz-title-row">
          <div className="gz-title-row-main">
            <span className="gz-kicker">Long-Term Direction</span>
            <h2 className="gz-page-title">The Long Horizon.</h2>
          </div>
          <p className="gz-title-aside">
            Our vision and mission define how we research, architect, and
            deliver lasting technology.
          </p>
        </header>

        <div className="gz-vm-grid">
          <section className="gz-vm-block">
            <div className="gz-vm-label">
              <span className="gz-roman">I</span>
              <h3 className="gz-smallcaps">Corporate Vision</h3>
            </div>
            <p>
              To become a respected independent multi-product technology
              company whose software, artificial intelligence, and decision
              intelligence products support clearer thinking and stronger
              organizations.
            </p>
          </section>
          <section className="gz-vm-block">
            <div className="gz-vm-label">
              <span className="gz-roman">II</span>
              <h3 className="gz-smallcaps">Corporate Mission</h3>
            </div>
            <p>
              To build from zero—combining disciplined software engineering,
              applied AI research, and responsible governance to create
              proprietary products that address real-world challenges.
            </p>
          </section>
        </div>

        <section className="gz-slogan-panel" aria-label="Official slogan">
          <GazetteSunburst className="gz-slogan-burst" />
          <span className="gz-smallcaps gz-slogan-kicker">
            The Official Slogan
          </span>
          <p className="gz-slogan-text">
            Build From Zero, <em>Powered By Innovation.</em>
          </p>
          <GazetteFleuron className="gz-slogan-fleuron" />
        </section>

        <div className="gz-practice-grid">
          <section className="gz-practice">
            <span className="gz-practice-num">01</span>
            <div>
              <h3>Independent Inquiry</h3>
              <p>
                Long-horizon research pursued beyond short-term trends and
                superficial hype.
              </p>
            </div>
          </section>
          <section className="gz-practice">
            <span className="gz-practice-num">02</span>
            <div>
              <h3>Disciplined Engineering</h3>
              <p>
                Modular, observable and security-minded systems, built from
                first principles.
              </p>
            </div>
          </section>
          <section className="gz-practice">
            <span className="gz-practice-num">03</span>
            <div>
              <h3>Ethical Governance</h3>
              <p>
                Accountable AI with provenance, auditability and human oversight
                at every step.
              </p>
            </div>
          </section>
        </div>

        <div className="gz-vision-foot">
          <PageRef to={4} onNavigate={onNavigate} className="gz-inline-ref">
            Next: The Product Desk <ArrowRight size={13} aria-hidden="true" />
          </PageRef>
        </div>
      </div>
      <PageFoot page="04" />
    </article>
  );
}

/* --------------------------------- page 05 -------------------------------- */

function ProductPage({ onNavigate }: { onNavigate?: PageNavigate }) {
  return (
    <article
      className="gz-sheet gz-sheet-interior"
      aria-label="MIRACLE LAMP — The Product Desk"
    >
      <PageHead section="The Product Desk" page="05" />
      <div className="gz-page-body">
        <header className="gz-product-head">
          <div>
            <span className="gz-kicker">Product Direction · In Development</span>
            <h2 className="gz-product-title">
              MIRACLE LAMP<span className="gz-product-title-dot">.</span>
            </h2>
            <p className="gz-product-tagline">
              “Illuminating Clarity in Complex Financial Decisions.”
            </p>
          </div>
          <div className="gz-product-badges">
            <span className="gz-badge">AI-Powered Decision Intelligence</span>
            <span className="gz-stamp gz-product-stamp" aria-hidden="true">
              In Development
            </span>
          </div>
        </header>

        <div className="gz-product-grid">
          <figure className="gz-product-figure">
            <div className="gz-product-plate">
              <GazetteLampArt className="gz-lamp-art" />
            </div>
            <figcaption>
              <span className="gz-cap-number">Fig. 1.</span> The lamp of
              clarity — an emblem for the product desk.
            </figcaption>
          </figure>

          <div className="gz-product-copy gz-prose">
            <p className="gz-dropcap">
              A decision-intelligence product direction focused on financial
              market analysis, risk management, and structured decision support,
              currently in development.
            </p>
            <section className="gz-product-section">
              <h3 className="gz-product-subhead">The Problem</h3>
              <p>
                Modern financial and institutional decision-makers operate
                amidst fragmented market feeds, opaque statistical models, and
                compressed decision windows. Existing tools often separate
                quantitative risk analytics from contextual synthesis, forcing
                teams to reconcile disconnected signals manually.
              </p>
            </section>
            <section className="gz-product-section">
              <h3 className="gz-product-subhead">The Vision</h3>
              <p>
                MIRACLE LAMP is being explored as a decision-intelligence
                environment—bringing historical and live market data, scenario
                evaluation, risk management, and paper-trading/testing together
                in an interpretable workspace. It makes no guarantee of profit
                or predictive accuracy and is not financial advice.
              </p>
            </section>
          </div>
        </div>

        <div className="gz-product-status">
          <div className="gz-product-status-copy">
            <span className="gz-status-label">Lifecycle Status</span>
            <p>
              <strong>In Development.</strong> No commercial release date,
              performance benchmark, or predictive-accuracy claim is published.
              It is intended for decision support and risk management only, not
              financial advice or guaranteed returns.
            </p>
          </div>
          <PageRef to={5} onNavigate={onNavigate} className="gz-inline-ref">
            Examine the architecture <ArrowRight size={13} aria-hidden="true" />
          </PageRef>
        </div>
      </div>
      <PageFoot page="05" />
    </article>
  );
}

/* --------------------------------- page 06 -------------------------------- */

function ArchitecturePage({ onNavigate }: { onNavigate?: PageNavigate }) {
  return (
    <article
      className="gz-sheet gz-sheet-interior"
      aria-label="The Architecture — Inside MIRACLE LAMP"
    >
      <PageHead section="The Architecture" page="06" />
      <div className="gz-page-body">
        <header className="gz-title-block gz-title-block-tight">
          <span className="gz-kicker">Inside the Engine</span>
          <h2 className="gz-page-title">Four Layers of Clarity.</h2>
          <p className="gz-deck">
            MIRACLE LAMP is being designed around a decoupled analytical core,
            separating ingestion normalization, quantitative risk computation,
            contextual LLM synthesis, and a traceable decision presentation
            layer. Implementation details remain subject to change during
            development.
          </p>
        </header>

        <div className="gz-arch-grid">
          <ol className="gz-arch-layers" aria-label="MIRACLE LAMP architecture layers">
            {PRODUCT_LAYERS.map((layer, index) => (
              <li key={layer.number} className="gz-arch-layer">
                <div className="gz-arch-rail" aria-hidden="true">
                  <span className="gz-arch-num">{layer.number}</span>
                  {index < PRODUCT_LAYERS.length - 1 ? (
                    <span className="gz-arch-connector" />
                  ) : null}
                </div>
                <div className="gz-arch-copy">
                  <h3 className="gz-arch-name">{layer.name}</h3>
                  <p>{layer.description}</p>
                </div>
              </li>
            ))}
          </ol>

          <aside className="gz-arch-side">
            <div className="gz-arch-side-block">
              <h3 className="gz-side-title">
                <GazetteStar className="gz-side-title-star" />
                Three Design Intents
              </h3>
              <dl className="gz-intent-list">
                {PRODUCT_INTENTS.map((intent) => (
                  <div key={intent.title}>
                    <dt>{intent.title}</dt>
                    <dd>{intent.description}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="gz-arch-note">
              <span className="gz-smallcaps">On Documentation</span>
              <p>
                Technical documentation and API integration specifications are
                maintained internally during development and are not publicly
                released.
              </p>
            </div>
          </aside>
        </div>

        <div className="gz-arch-foot">
          <PageRef to={4} onNavigate={onNavigate} className="gz-inline-ref">
            <ArrowLeft size={13} aria-hidden="true" /> Return to the Product Desk
          </PageRef>
          <span className="gz-type-label">
            Fig. 2 — A decoupled analytical core
          </span>
        </div>
      </div>
      <PageFoot page="06" />
    </article>
  );
}

/* --------------------------------- page 07 -------------------------------- */

function WorkshopPage({ onNavigate }: { onNavigate?: PageNavigate }) {
  return (
    <article
      className="gz-sheet gz-sheet-interior"
      aria-label="The Workshop — Technology Ecosystem"
    >
      <PageHead section="The Workshop" page="07" />
      <div className="gz-page-body">
        <header className="gz-title-row">
          <div className="gz-title-row-main">
            <span className="gz-kicker">Technology Ecosystem</span>
            <h2 className="gz-page-title">Six Disciplines. One Standard.</h2>
          </div>
          <p className="gz-title-aside">
            The technology domains beneath the ZERO &amp; ONE product
            directions—each explored from first principles for long-term
            maintainability.
          </p>
        </header>

        <div className="gz-tech-grid">
          {TECHNOLOGIES.map((tech) => (
            <section
              key={tech.name}
              className={`gz-tech-card gz-tech-card-${tech.icon}`}
              aria-label={tech.name}
            >
              <div className="gz-tech-head">
                <span className="gz-tech-icon">
                  <TechIcon icon={tech.icon} />
                </span>
                <div className="gz-tech-meta">
                  <span className="gz-tech-index">Discipline {tech.index}</span>
                  <span className="gz-tech-tagline">{tech.tagline}</span>
                </div>
              </div>
              <h3 className="gz-tech-name">{tech.name}</h3>
              <p className="gz-tech-summary">{tech.summary}</p>
            </section>
          ))}
        </div>

        <div className="gz-workshop-foot">
          <span className="gz-smallcaps">
            Research informs the products. Products test the research.
          </span>
          <span className="gz-workshop-links">
            <PageRef to={7} onNavigate={onNavigate} className="gz-inline-ref">
              Read the Research Journal <ArrowRight size={13} aria-hidden="true" />
            </PageRef>
            <span className="gz-foot-dot" aria-hidden="true">
              ·
            </span>
            <Link href="/technology" className="gz-inline-link">
              Explore technology domains <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </span>
        </div>
      </div>
      <PageFoot page="07" />
    </article>
  );
}

/* --------------------------------- page 08 -------------------------------- */

function ResearchPage({ onNavigate }: { onNavigate?: PageNavigate }) {
  return (
    <article
      className="gz-sheet gz-sheet-interior"
      aria-label="The Research Journal"
    >
      <PageHead section="The Research Journal" page="08" />
      <div className="gz-page-body">
        <header className="gz-title-row">
          <div className="gz-title-row-main">
            <span className="gz-kicker">Technical Notes &amp; Inquiry</span>
            <h2 className="gz-page-title">Notes from the Frontier.</h2>
          </div>
          <p className="gz-title-aside">
            Exploratory technical notes from ZERO &amp; ONE—questions pursued
            beyond short-term hype cycles and grounded in engineering practice.
            These notes are not presented as peer-reviewed publications.
          </p>
        </header>

        <div className="gz-research-grid">
          <div className="gz-paper-list">
            {RESEARCH_PAPERS.map((paper) => (
              <article key={paper.title} className="gz-paper">
                <div className="gz-paper-meta">
                  <span className="gz-paper-number">{paper.number}</span>
                  <span>{paper.field}</span>
                </div>
                <h3 className="gz-paper-title">{paper.title}</h3>
                <p className="gz-paper-byline">
                  {paper.group} · {paper.role}
                </p>
                <p className="gz-paper-abstract">{paper.abstract}</p>
                <blockquote className="gz-paper-excerpt">
                  {paper.excerpt}
                </blockquote>
                <Link href={paper.href} className="gz-inline-link">
                  Read the technical note <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>

          <aside className="gz-research-side">
            <div className="gz-fields">
              <h3 className="gz-side-title">
                <GazetteStar className="gz-side-title-star" />
                Fields of Inquiry
              </h3>
              <ul>
                {RESEARCH_FIELDS.map((field, index) => (
                  <li key={field}>
                    <span className="gz-field-num">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span>{field}</span>
                  </li>
                ))}
              </ul>
            </div>
            <figure className="gz-research-quote">
              <blockquote>“Beyond what exists.”</blockquote>
              <figcaption>
                Research &amp; Development at ZERO &amp; ONE explores
                foundational questions before translating validated concepts
                into disciplined product engineering.
              </figcaption>
            </figure>
            <div className="gz-research-links">
              <Link href="/research" className="gz-inline-link">
                Visit the research library <ArrowRight size={13} aria-hidden="true" />
              </Link>
              <PageRef to={8} onNavigate={onNavigate} className="gz-inline-ref">
                Meet the Directorate <ArrowRight size={13} aria-hidden="true" />
              </PageRef>
            </div>
          </aside>
        </div>
      </div>
      <PageFoot page="08" />
    </article>
  );
}

/* --------------------------------- page 09 -------------------------------- */

function DirectoratePage({ settings }: { settings: GazetteSettings }) {
  const phoneHref = settings.contactPhone
    ? `tel:${settings.contactPhone.replace(/[^+\d]/g, '')}`
    : null;

  return (
    <article
      className="gz-sheet gz-sheet-interior"
      aria-label="The Directorate — Leadership and Careers"
    >
      <PageHead section="The Directorate" page="09" />
      <div className="gz-page-body">
        <header className="gz-title-row">
          <div className="gz-title-row-main">
            <span className="gz-kicker">Stewardship &amp; Enquiries</span>
            <h2 className="gz-page-title">
              Leadership Driving Product Innovation.
            </h2>
          </div>
          <p className="gz-title-aside">
            Zero &amp; One Tech Solution Pvt., Ltd. is led by a leadership team
            responsible for product vision, company direction, and technology
            execution.
          </p>
        </header>

        <div className="gz-directorate-grid">
          <ol className="gz-leaders" aria-label="Leadership team">
            {LEADERS.map((leader) => (
              <li key={leader.name} className="gz-leader">
                <span className="gz-leader-monogram" aria-hidden="true">
                  {leader.initials}
                </span>
                <div className="gz-leader-id">
                  <h3>{leader.name}</h3>
                  <span>{leader.role}</span>
                </div>
                <p>{leader.description}</p>
              </li>
            ))}
          </ol>

          <aside className="gz-hiring" aria-label="Careers and enquiries">
            <div className="gz-hiring-head">
              <span className="gz-kicker">Careers</span>
              <h3>Join the Workshop.</h3>
              <p>
                No confirmed vacancies are currently published. Speculative
                enquiries are welcome through the institutional desk.
              </p>
            </div>
            {OPEN_ROLES.length > 0 && (
            <div className="gz-role-list">
              {OPEN_ROLES.map((role) => (
                <article key={role.title} className="gz-role">
                  <h4>
                    <Link href={role.href}>{role.title}</Link>
                  </h4>
                  <p className="gz-role-meta">
                    {role.department} · {role.location} · {role.type}
                  </p>
                  <p className="gz-role-summary">{role.summary}</p>
                </article>
              ))}
            </div>
            )}
            <div className="gz-hiring-desk">
              <span className="gz-smallcaps">Institutional Desk</span>
              {settings.contactEmail ? (
                <a href={`mailto:${settings.contactEmail}`}>
                  {settings.contactEmail}
                </a>
              ) : null}
              {settings.contactPhone && phoneHref ? (
                <a href={phoneHref}>{settings.contactPhone}</a>
              ) : null}
            </div>
            <Link href="/careers" className="gz-inline-link gz-hiring-link">
              Careers &amp; enquiries <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </div>
      <PageFoot page="09" />
    </article>
  );
}

/* --------------------------------- page 10 -------------------------------- */

function BackPage({ settings }: { settings: GazetteSettings }) {
  const socialLinks = settings.socialLinks ?? [];

  return (
    <article
      className="gz-sheet gz-sheet-dark gz-sheet-back"
      aria-label="The Last Word — Do or Die"
    >
      <span className="gz-back-border" aria-hidden="true" />
      <header className="gz-back-top">
        <span>The Zero &amp; One Gazette</span>
        <span>Vol. I — No. 01 · The Last Word</span>
      </header>

      <div className="gz-back-hero">
        <span className="gz-back-kicker">The Last Word</span>
        <p className="gz-back-statement">
          Do or Die<span className="gz-back-period">.</span>
        </p>
        <p className="gz-back-sub">Unbreakable commitment to our vision.</p>
        <GazetteFleuron className="gz-back-fleuron" />
        <p className="gz-back-motto">A Mindset. A Mission. A Movement.</p>
      </div>

      <div className="gz-back-bottom">
        <section className="gz-coupon" aria-label="Correspondence">
          <div className="gz-coupon-head">
            <div>
              <span className="gz-coupon-kicker">Correspondence</span>
              <h3>Write to the Institutional Desk</h3>
            </div>
            <GazetteStar className="gz-coupon-star" />
          </div>
          <div className="gz-coupon-cols">
            <div className="gz-coupon-contact">
              {settings.contactEmail ? (
                <p>
                  <span className="gz-smallcaps">Email</span>
                  <a href={`mailto:${settings.contactEmail}`}>
                    {settings.contactEmail}
                  </a>
                </p>
              ) : null}
              {settings.contactPhone ? (
                <p>
                  <span className="gz-smallcaps">Telephone</span>
                  <a href={telHref(settings.contactPhone)}>
                    {settings.contactPhone}
                  </a>
                </p>
              ) : null}
              {settings.headquartersLabel ? (
                <p>
                  <span className="gz-smallcaps">Company</span>
                  <span>{settings.headquartersLabel}</span>
                </p>
              ) : null}
            </div>
            <div className="gz-coupon-social">
              {socialLinks.length > 0 ? (
                <>
                  <span className="gz-smallcaps">Follow the Workshop</span>
                  <ul>
                    {socialLinks.map((link) => (
                      <li key={link.url}>
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {link.label || link.platform}
                          <span aria-hidden="true"> ↗</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
              <Link href="/contact" className="gz-coupon-link">
                Start a conversation <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <aside className="gz-colophon">
          <span className="gz-colophon-kicker">About This Edition</span>
          <p>
            This ten-page gazette is a demonstration edition prepared for ZERO
            &amp; ONE. Its articles are drawn from corporate materials for
            design and presentation purposes; it is not a corporate disclosure.
            MIRACLE LAMP is in development, HUMANITY LINK and ZERO &amp; ONE
            PLANNER &amp; MONITOR are planned product directions, and no
            commercial release date is announced.
          </p>
          <p className="gz-colophon-line">
            Set in Playfair Display, Libre Baskerville &amp; Special Elite. Ten
            sheets, one edition. Printed in the spirit of the reading room.
          </p>
          <Link href="/" className="gz-colophon-link">
            Return to ZERO &amp; ONE <span aria-hidden="true">→</span>
          </Link>
        </aside>
      </div>

      <footer className="gz-back-foot">
        <span>{settings.legalName}</span>
        <span>{settings.slogan}</span>
        <span>Page 10</span>
      </footer>
    </article>
  );
}

/* ------------------------------- dispatcher ------------------------------- */

export function GazetteSheet({ pageIndex, settings, onNavigate }: SheetProps) {
  switch (pageIndex) {
    case 0:
      return <CoverPage onNavigate={onNavigate} />;
    case 1:
      return (
        <InstitutionPage settings={settings} onNavigate={onNavigate} />
      );
    case 2:
      return <PillarsPage onNavigate={onNavigate} />;
    case 3:
      return <VisionPage onNavigate={onNavigate} />;
    case 4:
      return <ProductPage onNavigate={onNavigate} />;
    case 5:
      return <ArchitecturePage onNavigate={onNavigate} />;
    case 6:
      return <WorkshopPage onNavigate={onNavigate} />;
    case 7:
      return <ResearchPage onNavigate={onNavigate} />;
    case 8:
      return <DirectoratePage settings={settings} />;
    case 9:
    default:
      return <BackPage settings={settings} />;
  }
}

/**
 * All ten pages rendered in document order for print / PDF export.
 * Hidden on screen; each sheet occupies exactly one 11 × 8.5 in page.
 */
export function GazettePrintStack({ settings }: { settings: GazetteSettings }) {
  return (
    <div className="gz-print-stack" aria-hidden="true">
      {GAZETTE_PAGES.map((page, index) => (
        <div className="gz-print-page" key={page.number}>
          <GazetteSheet pageIndex={index} settings={settings} />
        </div>
      ))}
    </div>
  );
}
