# Database Architecture & Schema

The platform uses **PostgreSQL** via `@payloadcms/db-postgres` configured in `src/payload.config.ts`.

---

## Collections Overview (15 Collections)

| Collection Slug | Purpose | Versioned / Workflow |
|---|---|---|
| `users` | Admin & editorial accounts, RBAC role, MFA fields | Auth-enabled |
| `media` | Uploaded images/documents with thumbnail/card/hero sizes | Upload collection |
| `categories` | Taxonomy for articles, research, and news | Standard |
| `tags` | Granular topic tags | Standard |
| `pages` | Corporate & legal pages (`/about/*`, policies) | Workflow + Versions |
| `products` | Product ecosystem (e.g. `MIRACLE LAMP` — `in_development`) | Workflow + Versions |
| `technologies` | Core technology pillars (Software, AI, LLMs, Automation, FinTech, R&D) | Workflow + Versions |
| `research` | Technical research publications & abstracts | Workflow + Versions |
| `articles` | Engineering & corporate insights | Workflow + Versions |
| `news` | Corporate newsroom & announcements | Workflow + Versions |
| `careers` | Open institutional roles & requirements | Workflow + Versions |
| `enquiries` | Submitted contact form enquiries | Staff-only read |
| `navigation` | Configurable menus (`header`, `footer_*`, `footer_legal`) | Standard |
| `site-settings` | Global hero copy, slogan, closing CTA, social links, SEO defaults | Singleton-style |
| `audit-logs` | Immutable security & content audit trail | Append-only via `overrideAccess` |

---

## Editorial Workflow States

Collections using `workflowFields` (`src/collections/shared.ts`) share:
- `workflowStatus`: `draft` | `review` | `approved` | `published`
- `publishedAt`: Timestamp

Public queries in `src/lib/cms-queries.ts` strictly filter `workflowStatus: { equals: 'published' }`.

---

## Migration Discipline

1. Modify collection schemas in `src/collections/*.ts`.
2. Generate a migration:
   ```bash
   npm run migrate:create
   ```
3. Review generated SQL/TS in `src/migrations/`.
4. Apply migrations:
   ```bash
   npm run migrate
   ```
5. Never mutate production tables manually outside Payload migrations.
