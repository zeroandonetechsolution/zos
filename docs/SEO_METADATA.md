# SEO Metadata & Structured Data

**Date:** 30 December 2026  
**Canonical origin:** `https://www.zeroandonetechsolution.com` (local hosts preserved for development only)  
**Source of truth:** `src/lib/seo.ts` + per-route `generateMetadata`/`metadata` + content records (`src/content/site-content.json`, `src/content/leadership.ts`).

Metadata below was verified from the rebuilt production server (`http://127.0.0.1:3000`) on 30 December 2026.

---

## 1. Global defaults

| Field | Value |
| --- | --- |
| Default title | `ZERO & ONE | Independent Multi-Product Technology Company` |
| Title suffix | ` | ZERO & ONE` |
| Default description | `Zero & One Tech Solution Pvt., Ltd. is an independent multi-product technology company developing software, applications, AI, LLM, and automation products.` |
| Legal name | `Zero & One Tech Solution Pvt., Ltd.` |
| Brand | `ZERO & ONE` / `ZERO AND ONE` |
| Slogan | `Build From Zero, Powered By Innovation.` |
| Identity | `Independent Multi-Product Technology Company` |
| Keywords | ZERO & ONE, ZERO AND ONE, Zero & One Tech Solution Pvt., Ltd., Independent Multi-Product Technology Company, Software Product Development, AI Products, LLM Solutions, Intelligent Automation |
| Locale | `en_IN` |
| Official social profiles | Instagram `https://www.instagram.com/zos_itwing/`, YouTube `https://www.youtube.com/@zos_itwing`, X `https://x.com/zos_itwing` |
| Default OG/Twitter image | `/brand/logo-mark.png` (mark), with page-specific images where configured (e.g. `/images/institutional-inquiry.jpg`) |
| Contact | `info@zeroandonetechsolution.com`, `+91 9514518197` |

### Canonical host policy (`resolveSiteUrl`, `canonicalPath`, `absoluteUrl`)
- `localhost`/`127.0.0.1`/`::1` preserve request origin for local development.
- `zeroandonetechsolution.com` and `www.zeroandonetechsolution.com` normalize to `https://www.zeroandonetechsolution.com`.
- Legacy `*.vercel.app` preview hosts and invalid/non-site hosts fall back to the canonical origin, so sitemap, robots, canonical tags, Open Graph, and JSON-LD never advertise preview domains.
- Canonical URLs are emitted as same-origin paths with trailing slashes normalised and brand suffix added once (`withBrandTitle`).

---

## 2. Route metadata (verified output)

| Route | `<title>` | Meta description | Robots | Canonical |
| --- | --- | --- | --- | --- |
| `/` | ZERO & ONE \| Independent Multi-Product Technology Company | Zero & One Tech Solution Pvt., Ltd. is an independent multi-product technology company developing software, applications, AI, LLM, and automation products. | index, follow | https://www.zeroandonetechsolution.com |
| `/about` | About ZERO & ONE \| Independent Multi-Product Technology Company | Learn about Zero & One Tech Solution Pvt., Ltd., an independent multi-product technology company building software, AI, LLM, and automation products. | index, follow | /about |
| `/about/our-story` | Our Story \| ZERO & ONE | Our story is defined by intellectual curiosity, disciplined engineering, and the commitment to build original technology products that stand the test of time. | index, follow | /about/our-story |
| `/about/vision-and-mission` | Vision & Mission \| ZERO & ONE | To build, own, and advance foundational software and artificial intelligence products that support clearer thinking and stronger organizations. | index, follow | /about/vision-and-mission |
| `/about/values` | Core Values \| ZERO & ONE | A mindset, a mission, a movement: Build from zero. Be the one in a million. Power through technology. Solutions for every challenge. Do or die. | index, follow | /about/values |
| `/about/leadership` | Leadership \| ZERO & ONE | Founder-provided leadership of Zero & One Tech Solution Pvt., Ltd., with governance notes on proposed board roles and unverified records. | index, follow | /about/leadership |
| `/about/company-profile` | Company Profile \| ZERO & ONE | Official corporate profile, brand identity, and technology domain summary. | index, follow | /about/company-profile |
| `/products` | Product Directions \| ZERO & ONE | Explore ZERO & ONE product directions: MIRACLE LAMP (In Development), HUMANITY LINK (Planned), and ZERO & ONE PLANNER & MONITOR (Planned). | index, follow | /products |
| `/products/miracle-lamp` | MIRACLE LAMP \| ZERO & ONE | A decision-intelligence product direction focused on financial market analysis, risk management, and structured decision support, currently in development. | index, follow | /products/miracle-lamp |
| `/products/humanity-link` | HUMANITY LINK \| ZERO & ONE | A planned unified application integrating PROJECT VOICE to connect people, enable multilingual communication, and surface support and opportunities. | index, follow | /products/humanity-link |
| `/products/planner-monitor` | ZERO & ONE PLANNER & MONITOR | A planned universal planning and monitoring product direction for goals, tasks, progress tracking, AI-assisted execution, autonomous workflows, and decision support. | index, follow | /products/planner-monitor |
| `/technology` | Technology Platforms & AI Capabilities \| ZERO & ONE | Explore ZERO & ONE technology domains: software products, AI, LLM solutions, intelligent automation, and research. | index, follow | /technology |
| `/technology/software` | Software Products \| ZERO & ONE | Software and application engineering focused on modular, maintainable product foundations. | index, follow | /technology/software |
| `/technology/artificial-intelligence` | Artificial Intelligence \| ZERO & ONE | Applied machine intelligence focused on interpretable reasoning, evaluation, and practical product integration. | index, follow | /technology/artificial-intelligence |
| `/technology/large-language-models` | Large Language Models \| ZERO & ONE | Language systems, retrieval-assisted synthesis, and governed agent workflows explored as product capabilities. | index, follow | /technology/large-language-models |
| `/technology/automation` | Intelligent Automation \| ZERO & ONE | Operational workflow automation exploring deterministic orchestration, human-in-the-loop approval, and adaptive exception handling. | index, follow | /technology/automation |
| `/technology/fintech` | FinTech & Decision Intelligence \| ZERO & ONE | Decision-intelligence product focus spanning market analysis, scenario modeling, risk management, and paper-trading/testing. | index, follow | /technology/fintech |
| `/technology/research-and-development` | Research & Development \| ZERO & ONE | Exploratory technology research and early product incubation across software, AI, LLM, automation, and decision intelligence. | index, follow | /technology/research-and-development |
| `/research` | Research Notes & Technical Writing \| ZERO & ONE | Public technical notes from ZERO & ONE on artificial intelligence, LLM systems, software engineering, automation, and decision intelligence. | index, follow | /research |
| `/research/constrained-tool-interfaces-auditable-llms` | Constrained Tool Interfaces for Auditable LLMs \| ZERO & ONE | Technical note exploring schema-validated execution boundaries, deterministic state transitions, and audit logging considerations for LLM workflows. | index, follow | /research/… |
| `/research/epistemic-grounding-decision-intelligence` | Epistemic Grounding in Decision Intelligence \| ZERO & ONE | Technical note examining separation of deterministic quantitative risk kernels from probabilistic language synthesis to support provenance under uncertainty. | index, follow | /research/… |
| `/insights` | Insights on AI, Software & Product Engineering \| ZERO & ONE | Editorial insights from ZERO & ONE on AI products, LLM solutions, software engineering, and intelligent automation. | index, follow | /insights |
| `/insights/why-we-build-from-zero` | Why We Build From Zero \| ZERO & ONE | Reflections on architectural independence, first-principles software design, and why product companies should understand their foundational layers. | index, follow | /insights/… |
| `/insights/designing-clarity-under-complexity` | Designing Clarity Under Complexity \| ZERO & ONE | How classical institutional aesthetics and disciplined information architecture reduce cognitive overload in high-stakes analytical systems. | index, follow | /insights/… |
| `/newsroom` | Newsroom \| ZERO & ONE | Official newsroom of Zero & One Tech Solution Pvt., Ltd.: corporate dispatches, product development status notes, and engineering updates. | index, follow | /newsroom |
| `/newsroom/miracle-lamp-development-architecture-update` | MIRACLE LAMP Development Status \| ZERO & ONE | MIRACLE LAMP, a decision-intelligence product direction for financial market analysis and risk management, remains in development with no confirmed release date. | index, follow | /newsroom/… |
| `/newsroom/zero-and-one-launches-corporate-digital-platform` | ZERO & ONE Corporate Website \| ZERO & ONE | Zero & One Tech Solution Pvt., Ltd. maintains a corporate website presenting its company profile, product directions, technology focus, and contact channels. | index, follow | /newsroom/… |
| `/careers` | Careers \| ZERO & ONE | Careers and speculative enquiries at Zero & One Tech Solution Pvt., Ltd., an independent multi-product technology company. | index, follow | /careers |
| `/contact` | Contact ZERO & ONE \| Independent Multi-Product Technology Company | Contact Zero & One Tech Solution Pvt., Ltd. for corporate, product, research, media, and general enquiries. | index, follow | /contact |
| `/donate` | Support ZERO & ONE \| Independent Multi-Product Technology Company | Support independent research and product engineering at Zero & One Tech Solution Pvt., Ltd., an independent multi-product technology company. | index, follow | /donate |
| `/privacy-policy` | Privacy Policy \| ZERO & ONE | Privacy practices and data minimization commitments. | index, follow | /privacy-policy |
| `/terms-and-conditions` | Terms & Conditions \| ZERO & ONE | Terms of use, intellectual property notice, and informational disclaimers. | index, follow | /terms-and-conditions |
| `/cookie-policy` | Cookie Policy \| ZERO & ONE | Details on essential cookies and privacy-conscious analytics. | index, follow | /cookie-policy |
| `/newsletter` | The Zero & One Gazette — A Vintage Ten-Page Demonstration Edition \| ZERO & ONE | A ten-page vintage-style demonstration newsletter from ZERO & ONE: company principles, MIRACLE LAMP, research notes, leadership and Do or Die. | **noindex, nofollow, nocache** + HTTP `X-Robots-Tag: noindex, nofollow` | none emitted (noindex) |

Notes:
- Hidden draft careers detail routes are not generated in the sitemap and return 404 publicly; they are excluded from metadata requirements.
- `/products/planner-monitor` title currently relies on its `ZERO & ONE PLANNER & MONITOR` content/seo title rather than appending a duplicate brand suffix. (No duplicate brand word.)
- All Open Graph entries use `type: website` for corporate pages and article types for editorial/research/news detail pages, with `url` set to the canonical path and title/description synchronized with the page metadata. Twitter cards use `summary_large_image` with `/brand/logo-mark.png` unless a page-specific image is configured.
- OG/Twitter titles for `/research` were synchronized during copy cleanup so social cards match page metadata.

---

## 3. Sitemap and robots

### `robots.txt` (route handler `src/app/robots.txt/route.ts`)
- Comment: `# ZERO & ONE — Independent Multi-Product Technology Company`
- `User-agent: *` (plus `Googlebot` and `Bingbot` blocks): `Allow: /`; `Disallow: /zos`, `/control-center`, `/control-room`, `/admin`, `/login`, `/api/`, and `/_next/` for the wildcard block.
- `Sitemap: https://www.zeroandonetechsolution.com/sitemap.xml`

### `sitemap.xml` (route handler `src/app/sitemap.xml/route.ts`)
- Dynamic route; includes published pages, products, technologies, research, articles, news, and published careers only (drafts excluded).
- Every `<loc>` is normalized to the canonical www origin; verified by `tests/unit/sitemap-canonical.test.ts`.
- Does not include `/newsletter`, `/zos`, `/login`, `/api`, or legacy `/admin`/`/cms-studio`.

---

## 4. Structured data (JSON-LD)

Centralized builders in `src/lib/seo.ts`; rendered with `components/seo/JsonLd.tsx`.

| Entity | Where emitted | Key properties |
| --- | --- | --- |
| `Organization` (`#organization`) | Home/site layout | name `ZERO & ONE`, legalName `Zero & One Tech Solution Pvt., Ltd.`, slogan, url, logo, sameAs official socials, contactPoint (email/phone), description = independent multi-product technology company, `knowsAbout` = software, AI, LLM, automation, decision intelligence, R&D. No invented address, tax ID, founding date, employee count, awards, or ratings. |
| `WebSite` (`#website`) | Site-wide | name, url, publisher → `#organization`, inLanguage `en-IN`. |
| `WebPage` / `CollectionPage` / `ContactPage` | Relevant routes | page name/description, `isPartOf` website, `about` organization, canonical `@id`. |
| `BreadcrumbList` | Detail and nested pages | route hierarchy via `breadcrumbJsonLd`. |
| `Person` | `/about/leadership` only | seven founder-provided leaders; `jobTitle` set to the founder-provided proposed corporate designation; `description` states the proposed designation and that board/statutory appointments are not independently verified; `image` only for approved portraits (`jegatheeshwar.jpg`, `hema-sri.jpg`, `angel-rubi.jpg`, `thanunadhan-k-portrait.jpg`, `mani-bharathi-portrait.jpg`); leaders without approved portraits omit `image`. |
| `SoftwareApplication` / creative-work | Product dossier routes | product name, description, lifecycle/status wording; avoids offers/ratings/availability claims for unlaunched directions. |
| `TechArticle` | Research note detail routes | title, description, author attribution (`ZERO & ONE Applied AI Group` / `ZERO & ONE`), datePublished from content; no journal/peer-review claim. |
| `NewsArticle` | News detail routes | headline, datePublished, author/publisher organization, description; no launch claim beyond content. |
| `Article` | Insight detail routes | headline, description, datePublished, author, publisher. |
| `JobPosting` | Published careers only | On detail route for published records; hidden drafts do not emit. Employment type normalized to schema.org enum when emitted. |

---

## 5. Tests covering SEO

- `tests/unit/page-seo.test.ts` — route metadata/title/description/noindex assertions.
- `tests/unit/seo-helpers.test.ts` — canonical host normalization, absolute URLs, brand title de-duplication.
- `tests/unit/root-routing.test.ts` — home canonical/remote-host behavior and route separation.
- `tests/unit/sitemap-canonical.test.ts` — sitemap host/canonical consistency.
- `tests/unit/next-config-headers.test.ts` — security/noindex headers.
- `tests/e2e/newsroom-insights.spec.ts` — metadata rendering and header nav.
- `tests/e2e/newsletter.spec.ts` — `noindex, nofollow` meta + `X-Robots-Tag`, canonical absence, sitemap exclusion behavior.

---

## 6. Known content/SEO caveats

1. Metadata for `/about/vision-and-mission` and `/about/values` is sourced from page excerpts/fallbacks that predate the latest body edits but remain accurate to the final content; no unsupported claims.
2. No `hreflang`/multilingual alternates are declared; site is English (`en_IN`).
3. No analytics ID is configured (`analytics_umami_id: null`), so no analytics scripts/metadata are emitted.
4. No press contact or Twitter handle is configured (`press_email: null`, `twitterHandle: undefined`); JSON-LD omits them rather than guessing.
5. Any future verified statutory details (registered office, CIN, founding date) may be added to `Organization` JSON-LD only after founder/legal confirmation (see `docs/MISSING_INFORMATION_AND_FOUNDER_QUESTIONS.md`).
