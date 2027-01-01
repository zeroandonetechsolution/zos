# Unsupported or Inaccurate Content — Audit and Resolution Log

**Audit date:** 30 December 2026  
**Pre-audit snapshot:** `backups/2026-12-30-pre-audit/`  
**Authority for corrections:** founder brief / confirmations in the task context, plus existing repository facts. No third-party registry, auditor, or certification lookup was performed.

Every item below was found in the pre-audit site or content repository. “Resolution” describes what the live site now says and how the claim is labelled.

---

## 1. Positioning, identity and scale claims

| # | Pre-audit claim / location | Why unsupported or inaccurate | Resolution |
| --- | --- | --- | --- |
| 1.1 | “Global product-based technology company” / “Global Digital Operations” / “global scale” / “worldwide” (home, about, company profile, vision, leadership, footer, newsletter, SEO) | No evidence of established international operations; contradicts founder instruction to position as an independent multi-product technology company | Replaced across all pages, metadata, JSON-LD, footer/header, newsletter, and PDF with **independent, multi-product technology company** developing software, applications, AI products, LLM solutions, automation systems, digital platforms and technology R&D. No office, branch, or international-presence claim appears. |
| 1.2 | “Product-based” / “enterprise technology products” / enterprise vendor framing | Suggested a different business model (enterprise product vendor / IT services) not confirmed by founder | Removed/replaced with the approved multi-product identity and domain list. |
| 1.3 | “Global respect” / “solve consequential challenges” in mission/vision | Asserted future market standing as if achieved | Rewritten as long-term direction with explicit disclaimer: “These statements describe long-term direction and do not represent verified market position, revenue, or scale.” |
| 1.4 | Japan, China, UAE/Dubai implied activity (where present in narratives/assets) | Strategic interest only; no offices, partnerships, or investments | Public copy makes no operational claims for these markets; recorded as `PLANNED` / `UNKNOWN` in `company-data/`. Generic visual filenames (`global-horizon.jpg`) are not used as textual claims. |

## 2. Products and lifecycle status

| # | Pre-audit claim / location | Why unsupported or inaccurate | Resolution |
| --- | --- | --- | --- |
| 2.1 | MIRACLE LAMP described as “flagship platform” and “high-assurance” / “production” system | Implied a launched or near-launched commercial product and unverified security assurance | Renamed framing to **Product Direction · In Development**; status stored as `development_status: "in_development"`. No production/assurance claim. |
| 2.2 | Only MIRACLE LAMP listed as a product | Incomplete; founder specified three product directions | Added **HUMANITY LINK (Planned)** and **ZERO & ONE PLANNER & MONITOR (Planned)** routes and content records. |
| 2.3 | MIRACLE LAMP capabilities written in present tense (“Synthesizes…”, “Every analytical signal…”, guaranteed insight/profit implications) | Presented exploratory features as operating capabilities and risked implying investment assurance | Rewritten as intended/exploratory capabilities, with explicit no-guarantee, no-predictive-accuracy, no-financial-advice disclaimers and **paper-trading/testing** clarification. |
| 2.4 | PROJECT VOICE absent or potentially separate | Product architecture inaccurate | Integrated into HUMANITY LINK as a component, explicitly “not a separate product”. |
| 2.5 | No product lifecycle/release disclaimers | Readers could assume availability | Added lifecycle labels, status disclaimers, and release info on products index, product dossiers, news, terms, FAQ, and newsletter. |
| 2.6 | “Active engineering” / “active development” wording | Overstated maturity and conflicted with founder-confirmed “in development” | Replaced with **In Development** (MIRACLE LAMP) and **Planned** (HUMANITY LINK, PLANNER & MONITOR). |
| 2.7 | Newsletter architecture text described “Risk Management Architecture”, “Decision Provenance”, “maintained internally during active development” | Overstated architecture/capability maturity | Rewritten to **Risk Management**, **Decision Support & Provenance**, “maintained internally during development and are not publicly released”. |

## 3. Leadership and governance

| # | Pre-audit claim / location | Why unsupported or inaccurate | Resolution |
| --- | --- | --- | --- |
| 3.1 | Only five leaders listed; Mani Bharathi P missing | Incomplete versus founder-provided team | All six founder-provided leaders published: Jegatheeshwar S, Angel Rubi A, Thanunadhan K, Mani Bharathi P, Jai Surya S, Sham Prathik T. |
| 3.2 | Superseded / incorrect names: “Jegatheeshwar”, “Sham Prathik” | Name spelling inaccurate per founder confirmation | Corrected to **Jegatheeshwar S** and **Sham Prathik T**. |
| 3.3 | Incorrect titles: “Chief Technical Officer”, “Managing Director”, “Director” | Did not match founder-provided titles | Corrected to Founder & CEO / Chairman of the Board of Directors; President & Managing Director; Executive Director; Non-Executive Director & Chief Strategy Officer; CTO / proposed Independent Director; COO, Vice Chairman. |
| 3.4 | “Only verified, officially authorized leadership information is published” | Unsubstantiated self-verification claim | Removed; replaced with a transparency note that leadership roles are founder-provided and not independently verified against statutory corporate records. |
| 3.5 | No distinction for Jai Surya S’s proposed Independent Director role | Could mislead readers into believing a statutory appointment exists | Labelled **Proposed** on leadership pages, fallback content, SEO/JSON-LD notes, and company-data. |
| 3.6 | Missing biographies, qualifications and portraits | Inventing them would violate source rules | Biographies/qualifications marked `UNKNOWN`; only founder-provided portraits (`jegatheeshwar.jpg`, `angel-rubi.jpg`, `thanunadhan-k-portrait.jpg`, `mani-bharathi-portrait.jpg`) are used; Jai Surya S and Sham Prathik T use typographic plates. |

## 4. Careers, newsroom, research and legal pages

| # | Pre-audit claim / location | Why unsupported or inaccurate | Resolution |
| --- | --- | --- | --- |
| 4.1 | Two careers published as open (`full_time`, “Remote / Hybrid”) and included in sitemap | Unconfirmed vacancies/locations | Set `workflow_status: "draft"` and `location: "To be confirmed"`; hidden from public listings/sitemap; public career detail routes now 404. |
| 4.2 | News item “ZERO & ONE Launches Unified Corporate Digital Platform & CMS Architecture” with launch/platform/research-hub claims | Unverified launch and CMS capability claim | Retitled **“About the ZERO & ONE Corporate Website”** with neutral summary, slug preserved for link continuity, and a MIRACLE LAMP status disclaimer. |
| 4.3 | “Research Publications” / “Technical Publications” and scholarly framing (`ScholarlyArticle`) | Implied peer-reviewed or formal publications without evidence | Renamed **Research Notes**; added working-note disclaimers (“not a peer-reviewed publication / subject to founder confirmation”); JSON-LD changed to `TechArticle`; peer-review status marked `UNKNOWN`. |
| 4.4 | Privacy Policy asserted “encrypted PostgreSQL infrastructure”, “solely by authorized personnel”, “full audit logging” | Unverified deployment/security certification claims | Rewritten to voluntary form data, limited operational telemetry, configured database/access controls, and deployment-dependent security; no certification claim. |
| 4.5 | Terms asserted absolute proprietary IP ownership and “active engineering initiatives” | Overstated legal position and product status | Rephrased IP usage wording, added lifecycle notices and MIRACLE LAMP disclaimer. |
| 4.6 | Cookie Policy vague about cookies | Needed alignment with actual auth cookies | Clarified strictly necessary HTTP-only session cookies, no third-party advertising cookies, and conditional analytics without cross-site profiling. |
| 4.7 | Donate page used “flagship” / implied active contributions; no payment status | Potential misleading contribution expectations | Rewritten as voluntary contribution intent; states payment gateway pending, no online collection, not a charity, non-tax-deductible, no equity/governance/product guarantee. |

## 5. SEO, metadata, structured data and crawl controls

| # | Pre-audit claim / location | Why unsupported or inaccurate | Resolution |
| --- | --- | --- | --- |
| 5.1 | Metadata repeated “product-based”, “global”, “enterprise” wording | Search snippets contradicted true identity | Updated metadata titles/descriptions on all static/dynamic routes and `src/lib/seo.ts` defaults. |
| 5.2 | Organization/Person JSON-LD contained superseded roles/names and no governance caveats | Search engines could surface unverified facts | Centralized `COMPANY`, `LEADERS`, organization/website/breadcrumb/creative-work builders; `Person` entries only on leadership page with governance/proposed-role notes; no invented addresses, ratings, offers, awards or registration numbers. |
| 5.3 | Newsletter indexable | Demonstration edition could enter search index | Added metadata `robots: noindex, nofollow`, `nocache` where supported, `X-Robots-Tag: noindex, nofollow`, and exclusion from sitemap. |
| 5.4 | Legacy `/admin` and `/cms-studio` | Retired CMS entrypoints | Kept retired/404; ZOS Studio at `/zos`; robots disallows private and API routes. |
| 5.5 | Canonical/sitemap host inconsistencies | Duplicate/non-canonical indexing risk | Canonical origin fixed to `https://www.zeroandonetechsolution.com`; sitemap/robots tests updated. |

## 6. Technical defect discovered during audit

| # | Defect | Cause | Resolution |
| --- | --- | --- | --- |
| 6.1 | `/products` returned HTTP 500 (`TypeError: Cannot read properties of undefined (reading 'accentColor')`, digest `44857123`) after adding the two planned products | `getProductAtmosphere()` used signed right shift (`>>`) on an unsigned hash; certain hashes set the sign bit and produced negative array indices → `undefined` accent palette | Switched indexing shifts to unsigned (`>>>`) in `src/lib/productAtmosphere.ts`; verified all three product routes render. E2E expectations updated in `tests/e2e/products.spec.ts`. |

## 7. Items intentionally left unpublished (no claim made)

- Registered office address, incorporation date, CIN/registration numbers, tax identifiers, statutory director DINs.
- Revenue, funding, valuation, employee/customer/partner counts, market share.
- Client names, partnerships, awards, certifications, audits, compliance attestations.
- Launch dates, pricing, availability, benchmarks, accuracy metrics for any product.
- Leadership biographies/qualifications and portraits not provided by the founder.
- Any current Japan/China/UAE operations.
- Research peer-review or journal publication status.

These are tracked as `UNKNOWN` in `company-data/` and in `docs/MISSING_INFORMATION_AND_FOUNDER_QUESTIONS.md`.
