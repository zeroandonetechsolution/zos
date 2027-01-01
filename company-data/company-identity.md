# Company Identity — ZERO & ONE

## Core identity

| Element | Value | Label | Source |
| --- | --- | --- | --- |
| Brand name | ZERO & ONE | `VERIFIED` | `siteSettings`, `COMPANY` in `src/lib/seo.ts`, brand mark usage |
| Brand name (alternate) | ZERO AND ONE | `VERIFIED` | `src/lib/seo.ts` alternate name |
| Legal name | Zero & One Tech Solution Pvt., Ltd. | `VERIFIED` | `siteSettings`, `COMPANY.legalName`; founder brief |
| Official slogan | Build From Zero, Powered By Innovation. | `VERIFIED` | `siteSettings`, `COMPANY.slogan`; founder brief |
| Identity line | Independent Multi-Product Technology Company | `VERIFIED` | Current public content and founder brief |
| Primary website | https://www.zeroandonetechsolution.com | `VERIFIED` | `CANONICAL_SITE_URL` in `src/lib/seo.ts` |

## Brand mark and visual system

`VERIFIED` (source: repository assets and existing implementation; preserved during the audit)

- Brand mark assets: `public/brand/` (including `logo-mark.png`), used for canonical metadata, structured data, and interface chrome.
- Existing visual language: dark midnight/navy grounds with gold/champagne accents, editorial serif display typography, restrained geometry, and cinematic imagery.
- The brand mark and slogan are preserved; no new logo or visual identity was invented in this audit.
- Product artwork: MIRACLE LAMP has an existing product visual at `public/images/miracle-lamp-visual.jpg`. HUMANITY LINK and ZERO & ONE PLANNER & MONITOR currently render typographic plates rather than invented product imagery.
- Approved leadership portraits exist for Jegatheeshwar S, Angel Rubi A, Thanunadhan K, and Mani Bharthi P (`public/images/leadership/`). Hema Sri M, Jai Surya S, and Sham Prathik T use initials/typographic plates until authentic portraits are supplied.

## The five pillars

`VERIFIED` (founder brief; website copy, Values page, newsletter)

| Pillar | Motto | Short description |
| --- | --- | --- |
| Zero | Build From Zero | The courage to begin. |
| One | Be the One in a Million | The ambition to be extraordinary. |
| Tech | Power Through Technology | Empowering technology through intelligence & innovation. |
| Solution | Solutions for Every Challenge | Turning technology into meaningful answers. |
| Mindset | Do or Die | Unbreakable commitment to our vision. |

## Naming conventions

- Public brand styling is **ZERO & ONE** (ampersand with spaces).
- Legal documents and legal references use **Zero & One Tech Solution Pvt., Ltd.** exactly, including the period after `Pvt.`.
- Product names are **MIRACLE LAMP**, **HUMANITY LINK**, and **ZERO & ONE PLANNER & MONITOR**.
- **PROJECT VOICE** is a capability/component integrated within HUMANITY LINK. It is not presented as a separate product.
- Legacy misspelling “Sham Prathik” is superseded by the founder-provided spelling **Sham Prathik T**.
- Legacy spelling “Mani Bharathi P” is superseded by the founder-provided spelling **Mani Bharthi P**.
- Legacy “Jegatheeshwar” without suffix is superseded by **Jegatheeshwar S**.

## Tone and positioning rules

`VERIFIED` (founder brief)

- Describe ZERO & ONE as an independent, multi-product technology company building its own software, applications, AI products, LLM solutions, automation systems, digital platforms, and technology R&D.
- Do **not** describe it as an IT consultancy, outsourcing agency, website developer, or generic software services provider.
- Use precise lifecycle labels: **In Development** (MIRACLE LAMP) and **Planned** (HUMANITY LINK, ZERO & ONE PLANNER & MONITOR). Never imply a product is launched unless verified.
- Avoid unverified superlatives or scale claims (for example “global”, “world-class”, “leading”, “enterprise-grade”, “award-winning”, customer counts, employee counts, revenue, market share).
- Keep founder-provided leadership distinctions visible: roles are founder-provided and not independently verified against statutory records; proposed board roles are not legal appointments.
- For unavailable facts, state `UNKNOWN` internally and do not fill gaps with speculation.

## Identity unknowns

- Approved official tagline alternatives beyond the slogan: `UNKNOWN`.
- Brand registration/trademark status: `UNKNOWN`.
- Approved full logo usage guidelines, typography licences, and colour tokens as a formal brand book: `UNKNOWN` (current implementation is the de facto reference).
- Whether “ZERO & ONE Tech Solution” is an accepted alternate legal name: `UNKNOWN` (structured data currently lists it as an alternate brand string only).
