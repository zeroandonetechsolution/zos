import { getPayload } from 'payload';
import configPromise from '@payload-config';

async function upsertBySlug(
  payload: Awaited<ReturnType<typeof getPayload>>,
  collection:
    | 'pages'
    | 'products'
    | 'technologies'
    | 'research'
    | 'articles'
    | 'news'
    | 'careers'
    | 'categories'
    | 'tags',
  slug: string,
  data: Record<string, unknown>,
) {
  const existing = await payload.find({
    collection,
    where: { slug: { equals: slug } },
    limit: 1,
    overrideAccess: true,
  });

  if (existing.docs[0]) {
    return existing.docs[0];
  }

  return payload.create({
    collection,
    data: data as never,
    overrideAccess: true,
  });
}

export async function runSeed() {
  const payload = await getPayload({ config: configPromise });
  const now = new Date().toISOString();

  // 1. Users (RBAC roles)
  const adminEmail = process.env.ADMIN_SEED_EMAIL || 'admin@zeroandonetech.example';
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || 'ChangeThisStrongPassword!2026';

  const seedUsers = [
    {
      email: adminEmail,
      password: adminPassword,
      fullName: 'Principal System Administrator',
      role: 'super_admin',
      accountStatus: 'active',
      department: 'Platform Architecture & Security',
    },
    {
      email: 'editorial.manager@zeroandonetech.example',
      password: adminPassword,
      fullName: 'Editorial Content Manager',
      role: 'content_manager',
      accountStatus: 'active',
      department: 'Corporate Communications',
    },
    {
      email: 'research.editor@zeroandonetech.example',
      password: adminPassword,
      fullName: 'Research & Engineering Editor',
      role: 'editor',
      accountStatus: 'active',
      department: 'Research Division',
    },
    {
      email: 'corporate.publisher@zeroandonetech.example',
      password: adminPassword,
      fullName: 'Institutional Publisher',
      role: 'publisher',
      accountStatus: 'active',
      department: 'Governance & Publishing',
    },
  ];

  let superAdminId: number | string | undefined;

  for (const u of seedUsers) {
    const existing = await payload.find({
      collection: 'users',
      where: { email: { equals: u.email } },
      limit: 1,
      overrideAccess: true,
    });
    if (!existing.docs[0]) {
      const created = await payload.create({
        collection: 'users',
        data: u as never,
        overrideAccess: true,
      });
      if (u.role === 'super_admin') superAdminId = created.id;
    } else if (u.role === 'super_admin') {
      superAdminId = existing.docs[0].id;
    }
  }

  // 2. Site Settings
  const existingSettings = await payload.find({
    collection: 'site-settings',
    where: { key: { equals: 'default' } },
    limit: 1,
    overrideAccess: true,
  });

  if (!existingSettings.docs[0]) {
    await payload.create({
      collection: 'site-settings',
      overrideAccess: true,
      data: {
        key: 'default',
        companyName: 'ZERO & ONE',
        legalName: 'ZERO & ONE TECH SOLUTION PRIVATE LIMITED',
        slogan: 'Build From Zero, Powered By Innovation.',
        heroHeadline: 'Engineering the Intelligence for a Better Tomorrow.',
        heroSupportingText:
          'ZERO & ONE is a multi-product technology company developing software, artificial intelligence, large language models and intelligent automation to solve real-world challenges.',
        closingHeadline: 'The Future Is Not Simply Built. It Is Engineered.',
        contactEmail: 'contact@zeroandonetech.example',
        pressEmail: 'press@zeroandonetech.example',
        careersEmail: 'careers@zeroandonetech.example',
        headquartersLabel: 'Global Digital Operations',
        socialLinks: [
          { platform: 'linkedin', url: 'https://www.linkedin.com', label: 'LinkedIn' },
          { platform: 'x', url: 'https://x.com', label: 'X' },
          { platform: 'youtube', url: 'https://www.youtube.com', label: 'YouTube' },
        ],
        seoDefaults: {
          defaultTitle: 'ZERO & ONE — Multi-Product Technology Institution',
          titleSuffix: ' | ZERO & ONE',
          defaultDescription:
            'ZERO & ONE is a multi-product technology company engineering software, artificial intelligence, large language models, intelligent automation, and decision intelligence.',
        },
      },
    });
  }

  // 3. Navigation Menus
  const navConfigs = [
    {
      title: 'Primary Header Navigation',
      location: 'header',
      order: 1,
      isActive: true,
      items: [
        { label: 'Home', href: '/' },
        {
          label: 'About',
          href: '/about',
          children: [
            { label: 'Overview', href: '/about', description: 'Institutional overview and mandate' },
            { label: 'Our Story', href: '/about/our-story', description: 'Origins and founding ethos' },
            { label: 'Vision & Mission', href: '/about/vision-and-mission', description: 'Long-term technological direction' },
            { label: 'Values', href: '/about/values', description: 'Principles guiding every system' },
            { label: 'Leadership', href: '/about/leadership', description: 'Governance and stewardship' },
            { label: 'Company Profile', href: '/about/company-profile', description: 'Legal and corporate structure' },
          ],
        },
        {
          label: 'Technology',
          href: '/technology',
          children: [
            { label: 'Ecosystem Overview', href: '/technology', description: 'Unified architecture of capability' },
            { label: 'Software Products', href: '/technology/software', description: 'Foundational systems engineering' },
            { label: 'Artificial Intelligence', href: '/technology/artificial-intelligence', description: 'Applied machine intelligence' },
            { label: 'Large Language Models', href: '/technology/large-language-models', description: 'Reasoning and domain synthesis' },
            { label: 'Intelligent Automation', href: '/technology/automation', description: 'Autonomous operational orchestration' },
            { label: 'FinTech & Decision Intelligence', href: '/technology/fintech', description: 'Analytical clarity under uncertainty' },
            { label: 'Research & Development', href: '/technology/research-and-development', description: 'Long-horizon engineering labs' },
          ],
        },
        {
          label: 'Products',
          href: '/products',
          children: [
            { label: 'Product Ecosystem', href: '/products', description: 'All ZERO & ONE proprietary platforms' },
            { label: 'Miracle Lamp', href: '/products/miracle-lamp', description: 'Financial decision intelligence (In Development)' },
          ],
        },
        {
          label: 'Research',
          href: '/research',
          children: [
            { label: 'Research Index', href: '/research', description: 'Peer-grade technical publications' },
            { label: 'R&D Lab Focus', href: '/technology/research-and-development', description: 'Core scientific frontiers' },
          ],
        },
        {
          label: 'Insights',
          href: '/insights',
          children: [
            { label: 'Editorial Insights', href: '/insights', description: 'Essays on architecture and intelligence' },
            { label: 'Newsroom', href: '/newsroom', description: 'Official announcements and updates' },
          ],
        },
        { label: 'Careers', href: '/careers' },
        { label: 'Contact', href: '/contact' },
      ],
    },
    {
      title: 'Footer Corporate',
      location: 'footer_corporate',
      order: 2,
      isActive: true,
      items: [
        { label: 'About ZERO & ONE', href: '/about' },
        { label: 'Our Story', href: '/about/our-story' },
        { label: 'Vision & Mission', href: '/about/vision-and-mission' },
        { label: 'Values', href: '/about/values' },
        { label: 'Company Profile', href: '/about/company-profile' },
        { label: 'Careers', href: '/careers' },
        { label: 'Contact', href: '/contact' },
      ],
    },
    {
      title: 'Footer Technology',
      location: 'footer_technology',
      order: 3,
      isActive: true,
      items: [
        { label: 'Software Products', href: '/technology/software' },
        { label: 'Artificial Intelligence', href: '/technology/artificial-intelligence' },
        { label: 'Large Language Models', href: '/technology/large-language-models' },
        { label: 'Intelligent Automation', href: '/technology/automation' },
        { label: 'FinTech & Decision Intelligence', href: '/technology/fintech' },
        { label: 'Research & Development', href: '/technology/research-and-development' },
      ],
    },
    {
      title: 'Footer Products',
      location: 'footer_products',
      order: 4,
      isActive: true,
      items: [
        { label: 'Product Ecosystem', href: '/products' },
        { label: 'Miracle Lamp', href: '/products/miracle-lamp' },
      ],
    },
    {
      title: 'Footer Research & Insights',
      location: 'footer_research',
      order: 5,
      isActive: true,
      items: [
        { label: 'Research Publications', href: '/research' },
        { label: 'Insights', href: '/insights' },
        { label: 'Newsroom', href: '/newsroom' },
      ],
    },
    {
      title: 'Footer Legal',
      location: 'footer_legal',
      order: 6,
      isActive: true,
      items: [
        { label: 'Privacy Policy', href: '/privacy-policy' },
        { label: 'Terms & Conditions', href: '/terms-and-conditions' },
        { label: 'Cookie Policy', href: '/cookie-policy' },
        { label: 'Sitemap', href: '/sitemap.xml' },
      ],
    },
  ];

  for (const nav of navConfigs) {
    const existing = await payload.find({
      collection: 'navigation',
      where: { location: { equals: nav.location } },
      limit: 1,
      overrideAccess: true,
    });
    if (!existing.docs[0]) {
      await payload.create({
        collection: 'navigation',
        data: nav as never,
        overrideAccess: true,
      });
    }
  }

  // 4. Categories & Tags
  const catAi = await upsertBySlug(payload, 'categories', 'artificial-intelligence', {
    name: 'Artificial Intelligence',
    slug: 'artificial-intelligence',
    domain: 'research',
    description: 'Foundational research in machine intelligence and reasoning architectures.',
  });
  const catSystems = await upsertBySlug(payload, 'categories', 'systems-engineering', {
    name: 'Systems Engineering',
    slug: 'systems-engineering',
    domain: 'insights',
    description: 'High-assurance software architecture and resilient platform design.',
  });
  const catDecision = await upsertBySlug(payload, 'categories', 'decision-intelligence', {
    name: 'Decision Intelligence',
    slug: 'decision-intelligence',
    domain: 'research',
    description: 'Quantitative risk modeling and structured decision support systems.',
  });

  const tagFirstPrinciples = await upsertBySlug(payload, 'tags', 'first-principles', {
    name: 'First Principles',
    slug: 'first-principles',
  });
  const tagReasoning = await upsertBySlug(payload, 'tags', 'reasoning-systems', {
    name: 'Reasoning Systems',
    slug: 'reasoning-systems',
  });
  const tagArchitecture = await upsertBySlug(payload, 'tags', 'architecture', {
    name: 'Architecture',
    slug: 'architecture',
  });

  // 5. Technologies (5 principal ecosystem pillars + R&D)
  const techEntries = [
    {
      name: 'Software Products',
      slug: 'software',
      order: 1,
      shortTagline: 'Build. Scale. Transform.',
      iconKey: 'cpu',
      summary:
        'Resilient, modular software platforms engineered from first principles for institutional longevity and global scale.',
      overviewMarkdown:
        'ZERO & ONE designs and owns proprietary software systems built with strict architectural discipline, end-to-end observability, and zero-trust security boundaries.\n\nRather than assembling fragile point solutions, our software engineering practice emphasizes composable domain kernels, deterministic state management, and maintainable long-term evolution.',
      capabilities: [
        {
          title: 'Modular Platform Engineering',
          description: 'Cleanly bounded services and data models built to evolve without accumulating architectural debt.',
        },
        {
          title: 'High-Assurance Reliability',
          description: 'Typed contracts, automated verification suites, and verifiable operational telemetry.',
        },
        {
          title: 'Security by Architecture',
          description: 'Role-enforced access control, cryptographic hygiene, and immutable audit trails built in from day one.',
        },
      ],
      researchFocus: 'Formal verification patterns, distributed resilience, and maintainable multi-product foundations.',
      workflowStatus: 'published',
      publishedAt: now,
    },
    {
      name: 'Artificial Intelligence',
      slug: 'artificial-intelligence',
      order: 2,
      shortTagline: 'Think Deeper.',
      iconKey: 'brain',
      summary:
        'Domain-grounded machine intelligence built for verifiable reasoning, interpretability, and real-world operational rigor.',
      overviewMarkdown:
        'Artificial intelligence at ZERO & ONE is treated as an engineering discipline rather than spectacle. We focus on architectures where statistical inference pairs with explicit constraints, auditability, and human accountability.\n\nOur applied AI research supports multi-signal synthesis, anomaly detection, and structured analytical workflows across our product ecosystem.',
      capabilities: [
        {
          title: 'Interpretable Inference Pipelines',
          description: 'Structured feature attribution and trace inspection for regulated and mission-critical contexts.',
        },
        {
          title: 'Multi-Modal Signal Fusion',
          description: 'Combining structured quantitative series with unstructured institutional knowledge.',
        },
        {
          title: 'Evaluation & Alignment Harnesses',
          description: 'Continuous benchmark validation against adversarial edge cases and domain invariants.',
        },
      ],
      researchFocus: 'Epistemic uncertainty quantification, calibration under distribution shift, and grounded reasoning.',
      workflowStatus: 'published',
      publishedAt: now,
    },
    {
      name: 'Large Language Models',
      slug: 'large-language-models',
      order: 3,
      shortTagline: 'Understand More.',
      iconKey: 'cube',
      summary:
        'Specialized language systems, retrieval-augmented synthesis, and governed agentic workflows engineered for precision.',
      overviewMarkdown:
        'Large language models unlock unprecedented synthesis across vast corpora, provided they are constrained by rigorous grounding, provenance tracking, and deterministic tool interfaces.\n\nZERO & ONE engineers domain-adapted LLM architectures, hybrid retrieval engines, and structured verification layers that transform unstructured information into auditable insight.',
      capabilities: [
        {
          title: 'Provenance-Grounded Retrieval',
          description: 'Citation-linked context synthesis eliminating unverified assertions in analytical outputs.',
        },
        {
          title: 'Constrained Tool Orchestration',
          description: 'Schema-validated execution boundaries ensuring predictable model behavior in production.',
        },
        {
          title: 'Private Deployment Topologies',
          description: 'Self-hosted and sovereignty-conscious inference architectures protecting proprietary knowledge.',
        },
      ],
      researchFocus: 'Long-context reasoning fidelity, structured extraction accuracy, and verifiable chain-of-evidence.',
      workflowStatus: 'published',
      publishedAt: now,
    },
    {
      name: 'Intelligent Automation',
      slug: 'automation',
      order: 4,
      shortTagline: 'Achieve More.',
      iconKey: 'cog',
      summary:
        'Autonomous yet accountable operational workflows bridging deterministic orchestration and adaptive intelligence.',
      overviewMarkdown:
        'True operational leverage arises when repetitive complexity is automated without surrendering institutional oversight. ZERO & ONE develops intelligent automation frameworks that combine event-driven pipelines, human-in-the-loop approval gates, and adaptive exception handling.',
      capabilities: [
        {
          title: 'Event-Driven Orchestration',
          description: 'Resilient state machines with idempotent retries, dead-letter recovery, and full auditability.',
        },
        {
          title: 'Governed Approval Gates',
          description: 'Policy-aware escalation paths ensuring critical decisions remain under authorized human command.',
        },
        {
          title: 'Cross-System Integration',
          description: 'Typed connectors unifying internal data stores, analytical models, and operational interfaces.',
        },
      ],
      researchFocus: 'Self-healing execution graphs, policy-constrained autonomy, and latency-predictable orchestration.',
      workflowStatus: 'published',
      publishedAt: now,
    },
    {
      name: 'FinTech & Decision Intelligence',
      slug: 'fintech',
      order: 5,
      shortTagline: 'Decide Smarter.',
      iconKey: 'chart',
      summary:
        'Analytical platforms unifying market structure, scenario modeling, and disciplined risk governance.',
      overviewMarkdown:
        'Complex financial and strategic environments demand clarity amid noise. ZERO & ONE builds decision intelligence architectures designed to surface structural risk, synthesize multi-horizon market signals, and support disciplined capital and operational decisions.\n\nThis pillar anchors the architectural foundation of our flagship platform currently in active development: MIRACLE LAMP.',
      capabilities: [
        {
          title: 'Scenario & Regime Modeling',
          description: 'Structured stress evaluation across shifting macro and liquidity conditions.',
        },
        {
          title: 'Risk Surface Visibility',
          description: 'Transparent decomposition of exposures, correlations, and tail sensitivities.',
        },
        {
          title: 'Decision Auditability',
          description: 'Complete chronological trace of assumptions, model outputs, and human judgment.',
        },
      ],
      researchFocus: 'Decision intelligence under uncertainty, structural regime detection, and human-machine analytical synthesis.',
      workflowStatus: 'published',
      publishedAt: now,
    },
    {
      name: 'Research & Development',
      slug: 'research-and-development',
      order: 6,
      shortTagline: 'Beyond What Exists.',
      iconKey: 'compass',
      summary:
        'Independent long-horizon inquiry exploring foundational algorithms, reasoning architectures, and next-generation systems.',
      overviewMarkdown:
        'ZERO & ONE allocates sustained intellectual capital to fundamental engineering inquiry. Our Research & Development group operates with independence from short-term hype cycles, investigating foundational challenges before translating verified breakthroughs into proprietary products.',
      capabilities: [
        {
          title: 'Exploratory Prototyping',
          description: 'Rapid empirical validation of architectural hypotheses in isolated research sandboxes.',
        },
        {
          title: 'Technical Publications',
          description: 'Rigorous internal and public documentation of methodologies, constraints, and findings.',
        },
        {
          title: 'Product Incubation',
          description: 'Graduating validated research architectures into disciplined multi-product engineering tracks.',
        },
      ],
      researchFocus: 'Epistemic systems, hybrid neuro-symbolic reasoning, and resilient software primitives.',
      workflowStatus: 'published',
      publishedAt: now,
    },
  ];

  const techMap: Record<string, number | string> = {};
  for (const t of techEntries) {
    const doc = await upsertBySlug(payload, 'technologies', t.slug, {
      ...t,
      author: superAdminId,
    });
    techMap[t.slug] = doc.id;
  }

  // 6. Flagship Product: MIRACLE LAMP (Strictly "In Development", no fabricated metrics)
  await upsertBySlug(payload, 'products', 'miracle-lamp', {
    name: 'MIRACLE LAMP',
    slug: 'miracle-lamp',
    tagline: 'Illuminating Clarity in Complex Financial Decisions.',
    category: 'AI-Powered Decision Intelligence',
    developmentStatus: 'in_development',
    featured: true,
    introduction:
      'An intelligent technology platform focused on financial decision intelligence, market analysis and risk management.',
    problemStatement:
      'Modern financial and institutional decision-makers operate amidst fragmented market feeds, opaque statistical models, and compressed decision windows. Existing tools often separate quantitative risk analytics from contextual synthesis, forcing teams to reconcile disconnected signals manually.',
    vision:
      'MIRACLE LAMP is being engineered as a unified decision intelligence environment—bringing structured market analysis, scenario evaluation, and disciplined risk management together within an interpretable, high-assurance architectural frame.',
    features: [
      {
        title: 'Structured Market Analysis',
        description:
          'Synthesizes multi-dimensional market context and structural indicators into a coherent analytical workspace (under active engineering).',
        icon: 'compass',
      },
      {
        title: 'Risk Management Architecture',
        description:
          'Designed to surface exposure sensitivities, correlation shifts, and scenario boundaries transparently.',
        icon: 'shield',
      },
      {
        title: 'Decision Provenance',
        description:
          'Every analytical signal is intended to remain traceable to underlying inputs, assumptions, and model states.',
        icon: 'layers',
      },
    ],
    architectureSummary:
      'MIRACLE LAMP is structured around a decoupled analytical core, separating ingestion normalization, quantitative risk computation, contextual LLM synthesis, and an audited decision presentation layer.',
    architectureLayers: [
      {
        layer: '01 / Signal Ingestion & Normalization',
        description: 'Deterministic data validation and schema alignment layer for heterogeneous market and institutional inputs.',
      },
      {
        layer: '02 / Quantitative & Risk Kernel',
        description: 'Isolated analytical compute layer designed for scenario evaluation and risk decomposition.',
      },
      {
        layer: '03 / Reasoning & Synthesis Engine',
        description: 'Grounded intelligence layer translating structured signals into clear analytical narratives.',
      },
      {
        layer: '04 / Governance & Decision Interface',
        description: 'High-clarity operator console built with role-based permissions and chronological audit logs.',
      },
    ],
    demonstrations: [
      {
        title: 'Architecture & Concept Briefing',
        description:
          'MIRACLE LAMP is currently in active development. Institutional briefings and private preview access will be announced upon entering controlled beta.',
        url: '/contact',
      },
    ],
    documentationSummary:
      'Technical documentation and API integration specifications are maintained internally during active development and will be published progressively as subsystems reach release readiness.',
    releaseInfo:
      'Current Lifecycle Status: In Development. No commercial release date or performance benchmarks are published until validation gates are formally completed.',
    relatedTechnology: techMap['fintech'],
    workflowStatus: 'published',
    publishedAt: now,
    author: superAdminId,
  });

  // 7. Corporate & Legal Pages (Sitemap routes)
  const pageEntries = [
    {
      title: 'About ZERO & ONE',
      slug: 'about',
      routePath: '/about',
      sectionGroup: 'corporate',
      kicker: 'WHO WE ARE',
      heroHeadline: 'A Multi-Product Technology Company.',
      heroSubheadline:
        'We are a technology company with a long-term vision to build, own and deliver innovative products that empower individuals, businesses and industries worldwide.',
      excerpt:
        'ZERO & ONE TECH SOLUTION PRIVATE LIMITED is an independent multi-product technology institution dedicated to software, artificial intelligence, LLMs, and intelligent automation.',
      bodyMarkdown:
        'ZERO & ONE was conceived with a singular institutional conviction: enduring technology is not assembled from fleeting trends—it is engineered from zero with rigor, independence, and clarity of purpose.\n\nUnlike service agencies or single-feature startups, ZERO & ONE develops, owns, and governs a growing portfolio of interconnected technology platforms spanning foundational software, applied artificial intelligence, large language models, intelligent automation, and decision intelligence.',
      highlights: [
        { label: '01 / Mandate', title: 'Build From Zero', description: 'Original engineering rooted in first principles rather than derivative templates.' },
        { label: '02 / Structure', title: 'Multi-Product Ownership', description: 'Long-term stewardship of proprietary software and AI platforms.' },
        { label: '03 / Horizon', title: 'Global Relevance', description: 'Systems architected for resilience, transparency, and international scale.' },
      ],
    },
    {
      title: 'Our Story',
      slug: 'our-story',
      routePath: '/about/our-story',
      sectionGroup: 'corporate',
      kicker: 'ORIGINS & ETHOS',
      heroHeadline: 'Question. Explore. Discover.',
      heroSubheadline:
        'How an independent conviction in first-principles engineering shaped ZERO & ONE.',
      excerpt:
        'Our story is defined by intellectual curiosity, disciplined engineering, and the commitment to build original technology products that stand the test of time.',
      bodyMarkdown:
        'Every meaningful system begins at zero—with an unanswered question and the discipline to examine assumptions from the ground up. ZERO & ONE TECH SOLUTION PRIVATE LIMITED was established to serve as a permanent home for independent technological inquiry and multi-product software engineering.\n\nRather than chasing short-term consulting engagements or superficial hype, our focus remains anchored in creating proprietary systems where precision engineering and human insight converge.',
    },
    {
      title: 'Vision & Mission',
      slug: 'vision-and-mission',
      routePath: '/about/vision-and-mission',
      sectionGroup: 'corporate',
      kicker: 'LONG-TERM DIRECTION',
      heroHeadline: 'Engineering the Intelligence for a Better Tomorrow.',
      heroSubheadline:
        'Our vision and mission define how we research, architect, and deliver lasting technology.',
      excerpt:
        'To build, own, and advance foundational software and artificial intelligence products that elevate human judgment and institutional capability.',
      bodyMarkdown:
        '## Corporate Vision\nTo become a globally respected multi-product technology institution whose software, artificial intelligence, and decision intelligence platforms empower clearer thinking and stronger organizations worldwide.\n\n## Corporate Mission\nTo build from zero—combining disciplined software engineering, independent AI research, and ethical governance to create proprietary products that solve consequential real-world challenges.',
    },
    {
      title: 'Core Values',
      slug: 'values',
      routePath: '/about/values',
      sectionGroup: 'corporate',
      kicker: 'INSTITUTIONAL PRINCIPLES',
      heroHeadline: 'Principles That Outlast Cycles.',
      heroSubheadline:
        'Five foundational commitments governing every line of code and every product decision.',
      excerpt:
        'Build from zero. Think independently. Engineer intelligently. Innovate responsibly. Create lasting impact.',
      bodyMarkdown:
        '1. **Build From Zero** — We refuse intellectual shortcuts and superficial wrappers, favoring foundational comprehension.\n2. **Think Independently** — True innovation requires questioning consensus with empirical rigor.\n3. **Engineer Intelligently** — Clean architecture, security, and maintainability are non-negotiable.\n4. **Innovate Responsibly** — Artificial intelligence and automation must amplify human accountability and transparency.\n5. **Create Lasting Impact** — We measure progress by enduring utility rather than transient attention.',
    },
    {
      title: 'Leadership & Governance',
      slug: 'leadership',
      routePath: '/about/leadership',
      sectionGroup: 'corporate',
      kicker: 'STEWARDSHIP',
      heroHeadline: 'Governed by Engineering Discipline.',
      heroSubheadline:
        'Institutional stewardship dedicated to technical integrity, security, and long-horizon product execution.',
      excerpt:
        'ZERO & ONE operates under unified product, research, and security governance frameworks. Verified executive profiles are published here only upon official authorization.',
      bodyMarkdown:
        'ZERO & ONE TECH SOLUTION PRIVATE LIMITED maintains strict separation between public corporate disclosures and internal governance records.\n\nIn accordance with our institutional transparency standards, individual leadership biographies are published only when formally verified and authorized for public release through our Content Management System.',
    },
    {
      title: 'Company Profile',
      slug: 'company-profile',
      routePath: '/about/company-profile',
      sectionGroup: 'corporate',
      kicker: 'CORPORATE IDENTITY',
      heroHeadline: 'ZERO & ONE TECH SOLUTION PRIVATE LIMITED.',
      heroSubheadline:
        'An independent multi-product technology company focused on software, AI, LLMs, intelligent automation, and decision intelligence.',
      excerpt:
        'Official corporate profile, brand identity, and technology domain summary.',
      bodyMarkdown:
        '- **Brand Name:** ZERO & ONE\n- **Legal Entity:** ZERO & ONE TECH SOLUTION PRIVATE LIMITED\n- **Official Slogan:** Build From Zero, Powered By Innovation.\n- **Business Identity:** Multi-Product Technology Company\n- **Core Domains:** Software Products, Artificial Intelligence, Large Language Models, Intelligent Automation, FinTech & Decision Intelligence.\n- **Flagship Product (In Development):** MIRACLE LAMP',
    },
    {
      title: 'Privacy Policy',
      slug: 'privacy-policy',
      routePath: '/privacy-policy',
      sectionGroup: 'legal',
      kicker: 'LEGAL & COMPLIANCE',
      heroHeadline: 'Privacy Policy.',
      heroSubheadline: 'How ZERO & ONE handles, protects, and minimizes personal information.',
      excerpt: 'Institutional privacy standards and data minimization commitments.',
      bodyMarkdown:
        'ZERO & ONE TECH SOLUTION PRIVATE LIMITED respects individual privacy and practices strict data minimization across our corporate website and digital platforms.\n\n## Information Collected\nWe collect only information you voluntarily submit through our enquiry forms (such as name, email address, organization, and message content) and privacy-conscious operational telemetry configured without invasive cross-site tracking.\n\n## Use & Protection\nSubmitted enquiries are stored securely in encrypted PostgreSQL infrastructure and accessed solely by authorized personnel under role-based access controls and full audit logging.\n\n## Contact\nFor privacy enquiries or data deletion requests, please reach us via our official Contact page.',
    },
    {
      title: 'Terms & Conditions',
      slug: 'terms-and-conditions',
      routePath: '/terms-and-conditions',
      sectionGroup: 'legal',
      kicker: 'LEGAL & COMPLIANCE',
      heroHeadline: 'Terms & Conditions.',
      heroSubheadline: 'Governing terms for accessing the ZERO & ONE corporate digital platform.',
      excerpt: 'Terms of use, intellectual property notice, and informational disclaimers.',
      bodyMarkdown:
        'By accessing this corporate website operated by ZERO & ONE TECH SOLUTION PRIVATE LIMITED, you agree to comply with these Terms & Conditions.\n\n## Intellectual Property\nThe ZERO & ONE name, emblem, circuit-infinity brand identity, editorial content, and product concepts (including MIRACLE LAMP) remain the proprietary intellectual property of ZERO & ONE TECH SOLUTION PRIVATE LIMITED.\n\n## Product Lifecycle Notices\nProducts designated as "Research" or "In Development" represent active engineering initiatives and do not constitute commercial offerings, warranties, or financial advice.',
    },
    {
      title: 'Cookie Policy',
      slug: 'cookie-policy',
      routePath: '/cookie-policy',
      sectionGroup: 'legal',
      kicker: 'LEGAL & COMPLIANCE',
      heroHeadline: 'Cookie Policy.',
      heroSubheadline: 'Minimal, security-first cookie usage across the ZERO & ONE platform.',
      excerpt: 'Details on essential session cookies and privacy-conscious analytics.',
      bodyMarkdown:
        'ZERO & ONE uses strictly necessary HTTP-only cookies to maintain secure administrative authentication sessions and CSRF protections. We do not deploy third-party advertising cookies or cross-site behavioral trackers.',
    },
  ];

  for (const p of pageEntries) {
    await upsertBySlug(payload, 'pages', p.slug, {
      ...p,
      workflowStatus: 'published',
      publishedAt: now,
      author: superAdminId,
    });
  }

  // 8. Research Publications
  const researchEntries = [
    {
      title: 'Epistemic Grounding in Multi-Agent Decision Intelligence Architectures',
      slug: 'epistemic-grounding-decision-intelligence',
      researchArea: 'decision_intelligence',
      abstract:
        'An architectural examination of separating deterministic quantitative risk kernels from probabilistic language synthesis so analytical platforms maintain full provenance under uncertainty.',
      bodyMarkdown:
        'Modern decision support platforms increasingly combine statistical forecasting with large language models. Without strict architectural separation, generative fluency can obscure numerical uncertainty.\n\nThis technical note outlines a four-tier separation pattern—ingestion validation, deterministic risk evaluation, provenance-constrained synthesis, and audited operator review—informing ongoing engineering inside ZERO & ONE.',
      authors: [{ name: 'ZERO & ONE Research Group', role: 'Decision Intelligence Lab' }],
      categories: [catDecision.id, catAi.id],
      tags: [tagFirstPrinciples.id, tagReasoning.id],
      publishedDate: now,
      workflowStatus: 'published',
      publishedAt: now,
    },
    {
      title: 'Constrained Tool Interfaces for Auditable Large Language Model Workflows',
      slug: 'constrained-tool-interfaces-auditable-llms',
      researchArea: 'llm',
      abstract:
        'Investigating schema-validated execution boundaries, deterministic state transitions, and cryptographic audit logging for enterprise LLM orchestration.',
      bodyMarkdown:
        'Deploying large language models within institutional environments requires predictability. By binding tool execution to strict Zod-validated schemas, role-enforced permission matrices, and immutable audit records, organizations gain synthesis speed without sacrificing operational governance.',
      authors: [{ name: 'ZERO & ONE Applied AI Group', role: 'LLM Systems Engineering' }],
      categories: [catAi.id],
      tags: [tagReasoning.id, tagArchitecture.id],
      publishedDate: now,
      workflowStatus: 'published',
      publishedAt: now,
    },
  ];

  for (const r of researchEntries) {
    await upsertBySlug(payload, 'research', r.slug, {
      ...r,
      author: superAdminId,
    });
  }

  // 9. Insights Articles
  const articleEntries = [
    {
      title: 'Why We Build From Zero: Institutional Engineering in an Era of Wrappers',
      slug: 'why-we-build-from-zero',
      summary:
        'Reflections on architectural independence, first-principles software design, and why enduring technology companies own their foundational layers.',
      bodyMarkdown:
        'Across the contemporary software landscape, speed is frequently confused with depth. Thin interfaces layered atop opaque third-party APIs can produce rapid prototypes, yet they surrender control over reliability, security, and long-term evolution.\n\nAt ZERO & ONE, building from zero means understanding every boundary of the systems we ship—from database schema integrity and role-enforced security to typography and human decision clarity.',
      category: catSystems.id,
      tags: [tagFirstPrinciples.id, tagArchitecture.id],
      authorName: 'ZERO & ONE Editorial Board',
      featured: true,
      readingTimeMinutes: 6,
      workflowStatus: 'published',
      publishedAt: now,
    },
    {
      title: 'Designing Clarity Under Complexity: Lessons Behind Decision Intelligence',
      slug: 'designing-clarity-under-complexity',
      summary:
        'How classical institutional aesthetics and disciplined information architecture reduce cognitive overload in high-stakes analytical systems.',
      bodyMarkdown:
        'High-consequence analytical tools do not benefit from visual noise. Borrowing from classical editorial hierarchy—deliberate negative space, legible typography, and restrained contrast—allows operators to focus on structural truth rather than decorative telemetry.',
      category: catDecision.id,
      tags: [tagReasoning.id],
      authorName: 'ZERO & ONE Design & Architecture',
      featured: false,
      readingTimeMinutes: 5,
      workflowStatus: 'published',
      publishedAt: now,
    },
  ];

  for (const a of articleEntries) {
    await upsertBySlug(payload, 'articles', a.slug, {
      ...a,
      author: superAdminId,
    });
  }

  // 10. Newsroom Updates
  const newsEntries = [
    {
      title: 'ZERO & ONE Launches Unified Corporate Digital Platform & CMS Architecture',
      slug: 'zero-and-one-launches-corporate-digital-platform',
      announcementType: 'corporate_announcement',
      summary:
        'ZERO & ONE TECH SOLUTION PRIVATE LIMITED introduces its unified corporate web platform, research publishing hub, and governed multi-role content infrastructure.',
      bodyMarkdown:
        'ZERO & ONE has deployed its new corporate digital platform designed to unify public corporate communications, product ecosystem documentation, research publications, and administrative governance under a single modular architecture.',
      featured: true,
      publishedDate: now,
      workflowStatus: 'published',
      publishedAt: now,
    },
    {
      title: 'Development Progress Update: MIRACLE LAMP Decision Intelligence Architecture',
      slug: 'miracle-lamp-development-architecture-update',
      announcementType: 'product_announcement',
      summary:
        'Core risk modeling and provenance-grounded synthesis layers continue advancing inside the MIRACLE LAMP engineering track (Status: In Development).',
      bodyMarkdown:
        'Engineering work on MIRACLE LAMP—ZERO & ONE’s flagship financial decision intelligence, market analysis, and risk management platform—remains in active development with focus on modular analytical isolation and auditability.',
      featured: false,
      publishedDate: now,
      workflowStatus: 'published',
      publishedAt: now,
    },
  ];

  for (const n of newsEntries) {
    await upsertBySlug(payload, 'news', n.slug, {
      ...n,
      author: superAdminId,
    });
  }

  // 11. Careers
  const careerEntries = [
    {
      title: 'Principal Systems & Full-Stack Architect',
      slug: 'principal-systems-full-stack-architect',
      department: 'Core Platform Engineering',
      location: 'Remote / Hybrid',
      employmentType: 'full_time',
      isOpen: true,
      summary:
        'Architect modular TypeScript, Next.js, and PostgreSQL platforms supporting ZERO & ONE’s multi-product ecosystem.',
      responsibilitiesMarkdown:
        '- Design maintainable, security-hardened full-stack systems.\n- Lead database schema evolution, RBAC architecture, and automated verification.\n- Collaborate directly with AI and decision intelligence researchers.',
      requirementsMarkdown:
        '- Deep mastery of TypeScript, distributed web systems, and relational databases.\n- Strong security mindset and commitment to clean, testable engineering.',
      workflowStatus: 'published',
      publishedAt: now,
    },
    {
      title: 'Applied AI & Decision Intelligence Engineer',
      slug: 'applied-ai-decision-intelligence-engineer',
      department: 'Research & Intelligence',
      location: 'Remote / Hybrid',
      employmentType: 'full_time',
      isOpen: true,
      summary:
        'Build provenance-grounded LLM pipelines and quantitative risk evaluation modules contributing to MIRACLE LAMP and future platforms.',
      responsibilitiesMarkdown:
        '- Engineer reproducible evaluation harnesses and structured synthesis pipelines.\n- Partner with quantitative analysts on scenario modeling and uncertainty framing.',
      requirementsMarkdown:
        '- Experience with modern ML/LLM engineering, Python/TypeScript tooling, and rigorous testing.',
      workflowStatus: 'published',
      publishedAt: now,
    },
  ];

  for (const c of careerEntries) {
    await upsertBySlug(payload, 'careers', c.slug, {
      ...c,
      author: superAdminId,
    });
  }

  console.log('[SEED] ZERO & ONE platform database seeded cleanly.');
}

// Allow direct execution via `tsx src/db/seed.ts`
const isDirectRun =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  process.argv[1].endsWith('seed.ts');

if (isDirectRun) {
  runSeed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[SEED_ERROR]', err);
      process.exit(1);
    });
}
