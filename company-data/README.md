# ZERO & ONE — Company Information Repository

This repository is the single internal source of truth for public-facing company facts used by the ZERO & ONE website. It separates what is confirmed, what was supplied by the founder, what is only planned or proposed, and what remains unknown.

The website itself is served from application-managed static content (`src/content/site-content.json`, `src/content/leadership.ts`, `src/content/newsletter.ts`, `src/lib/seo.ts`). This folder documents the underlying facts and their evidence status so future copy changes do not drift into unsupported claims.

## Label legend

| Label | Meaning |
| --- | --- |
| `VERIFIED` | Confirmed against the current repository source and/or the supplied founder brief, with the source cited. Unless an external register is named, this means verified in project records — **not** independently verified with a statutory registry, auditor, or third party. |
| `FOUNDER CONFIRMED` | Explicitly provided or approved by the founder for this engagement. Recorded as founder-provided pending independent or legal documentation where relevant. |
| `PLANNED` | A stated product direction, strategic interest, or future activity that is not launched, implemented, or active. |
| `PROPOSED` | A role or activity that has been proposed but is not a legally registered appointment, approved commitment, or confirmed fact. |
| `UNKNOWN` | Not provided or not verifiable from the available sources. Requires founder confirmation before publication. |

## Source hierarchy

1. Founder-provided brief and follow-up confirmations (highest authority for strategy, leadership, and product direction; legal/statutory records still require documentary verification).
2. Existing official website content and configuration (`src/content/site-content.json`, `src/content/leadership.ts`, `src/lib/seo.ts`, and public page implementations).
3. Repository technical documentation and configuration (for website behaviour and CMS/content architecture only).
4. External public sources — **none used to verify company claims in this pass**; any future external source must be recorded explicitly.

## Strict publication rules

- ZERO & ONE is an **independent, multi-product technology company** developing software, applications, AI products, LLM solutions, automation systems, digital platforms, and technology R&D. It is not presented as an IT consultancy, outsourcing agency, website developer, or generic software services provider.
- Do not state or imply “global company”, established international operations, offices, branches, partnerships, investments, awards, certifications, revenue, employee counts, customer counts, client lists, market share, or launch dates unless confirmed and sourced.
- Product directions must carry their lifecycle label. MIRACLE LAMP is **In Development**. HUMANITY LINK and ZERO & ONE PLANNER & MONITOR are **Planned**. None is launched.
- HUMANITY LINK integrates PROJECT VOICE. PROJECT VOICE is not a separate product.
- MIRACLE LAMP makes no guarantee of profit or predictive accuracy and is not financial advice.
- Leadership names and corporate designations are founder-provided proposed designations. Board and statutory appointments (including proposed Independent Director and other director roles) are not independently verified against corporate records. Do not invent biographies, qualifications, prior experience, or portraits.
- Japan, China, and UAE/Dubai are strategic interests/planned considerations only. No offices, partnerships, or investments are claimed.
- Where information is unavailable, write `UNKNOWN` and add a founder question in `docs/MISSING_INFORMATION_AND_FOUNDER_QUESTIONS.md`.

## File index (17 files including this README)

| File | Scope |
| --- | --- |
| [`README.md`](./README.md) | Label system, sources, rules, and index |
| [`company-profile.md`](./company-profile.md) | Master company identity and fact sheet |
| [`company-history.md`](./company-history.md) | Known history, origin narrative, and timeline gaps |
| [`company-identity.md`](./company-identity.md) | Brand, legal name, slogan, pillars, and naming rules |
| [`company-vision-mission.md`](./company-vision-mission.md) | Vision, mission, and long-term direction |
| [`company-philosophy.md`](./company-philosophy.md) | Five pillars, first-principles philosophy, and governance ethos |
| [`company-leadership.md`](./company-leadership.md) | Founder-provided leadership profiles and governance notes |
| [`company-governance.md`](./company-governance.md) | Governance disclosures, proposed roles, and statutory gaps |
| [`company-products.md`](./company-products.md) | Product directions, lifecycle status, scope, and disclaimers |
| [`company-services.md`](./company-services.md) | Services position and confirmed absence of service offerings |
| [`company-business-model.md`](./company-business-model.md) | Known business model facts and commercial unknowns |
| [`company-contact.md`](./company-contact.md) | Official contact channels and social profiles |
| [`company-faq.md`](./company-faq.md) | Approved answers to common public questions |
| [`company-legal-information.md`](./company-legal-information.md) | Legal identity, policy notes, and unverified statutory details |
| [`company-market-strategy.md`](./company-market-strategy.md) | Positioning, audiences, and international strategic interests |
| [`company-technology-capabilities.md`](./company-technology-capabilities.md) | Six technology domains and capability language |
| [`company-website-content.md`](./company-website-content.md) | Website information architecture, content ownership, and SEO rules |

## Status snapshot

- **Brand, legal name, slogan, official contact channels, social profiles:** `VERIFIED` in site content/configuration.
- **Independent multi-product positioning and six technology domains:** `VERIFIED` in current content; strategic direction `FOUNDER CONFIRMED`.
- **Three product directions and their lifecycle statuses:** `FOUNDER CONFIRMED` (with `PLANNED` status for HUMANITY LINK and ZERO & ONE PLANNER & MONITOR; MIRACLE LAMP in development).
- **Founder-provided leadership team (seven people):** `FOUNDER CONFIRMED` corporate structure; board and C-suite designations are published as `PROPOSED` founder-provided designations and not independently verified against corporate records; statutory status `UNKNOWN`.
- **International activity (Japan, China, UAE/Dubai):** `PLANNED` strategic interest only; operational details `UNKNOWN`.
- **Statutory registrations, registered address, financials, headcount, customers, partnerships, release dates, certifications, awards:** `UNKNOWN`.

## Maintenance

Update this repository whenever public company facts change. Every edited claim must keep a label and a source. Do not copy internal speculation into public website content without founder confirmation. The supporting audit and founder-question records live in `docs/`.
