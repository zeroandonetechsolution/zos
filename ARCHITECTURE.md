# System Architecture

## High-Level Architecture

```
                         ┌───────────────────────────┐
                         │   Caddy Reverse Proxy     │
                         │  (TLS / HTTPS / Headers)  │
                         └─────────────┬─────────────┘
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    Next.js 15 App Router (Standalone)                   │
│                                                                         │
│  ┌──────────────────────┐   ┌──────────────────┐   ┌─────────────────┐  │
│  │ Public Website       │   │ Payload CMS v3   │   │ Custom API v1   │  │
│  │ (frontend) routes    │   │ /cms-studio      │   │ /api/v1/*       │  │
│  │ SSR + Dynamic CMS    │   │ /api/cms/*       │   │ /api/metrics    │  │
│  └──────────┬───────────┘   └────────┬─────────┘   └────────┬────────┘  │
│             └────────────────────────┼──────────────────────┘           │
│                                      ▼                                  │
│                  Security Middleware + RBAC + Zod + Audit               │
└──────────────────────────────┬──────────────────────────┬───────────────┘
                               │                          │
                               ▼                          ▼
                  ┌──────────────────────┐   ┌─────────────────────────┐
                  │   PostgreSQL 17      │   │   MinIO / S3 Storage    │
                  │   (Payload Adapter)  │   │   (or local ./media)    │
                  └──────────────────────┘   └─────────────────────────┘
```

---

## Directory Structure

```
src/
├── app/
│   ├── (frontend)/          # Public corporate website & /admin redirect
│   │   ├── about/           # /about and /about/[section]
│   │   ├── technology/      # /technology and /technology/[slug]
│   │   ├── products/        # /products and /products/[slug]
│   │   ├── research/        # /research and /research/[slug]
│   │   ├── insights/        # /insights and /insights/[slug]
│   │   ├── newsroom/        # /newsroom and /newsroom/[slug]
│   │   ├── careers/         # /careers and /careers/[slug]
│   │   ├── contact/         # /contact (with ContactForm)
│   │   ├── privacy-policy/
│   │   ├── terms-and-conditions/
│   │   └── cookie-policy/
│   ├── (payload)/           # Payload CMS Studio & auto-generated APIs
│   │   ├── cms-studio/
│   │   ├── api/cms/[...slug]/
│   │   └── api/graphql/
│   ├── api/
│   │   ├── metrics/         # Prometheus scrape endpoint
│   │   └── v1/              # Enquiries, Search, Admin Dashboard Stats
│   ├── robots.txt/
│   └── sitemap.xml/
├── collections/             # 15 Payload CMS collection definitions
├── components/              # Brand, motion, layout, content, and contact UI
├── db/
│   └── seed.ts              # Idempotent database seed script
├── lib/
│   ├── cms-queries.ts       # Published-only CMS query layer
│   ├── metrics.ts           # Prometheus counters
│   ├── payload.ts           # Singleton Payload client
│   ├── rbac.ts              # 5-role RBAC & workflow transition rules
│   └── security/            # Rate limiting, TOTP MFA, sanitization, audit logs
├── middleware.ts            # Edge/server rate limiting & CMS security headers
└── payload.config.ts        # Central Payload CMS configuration
```
