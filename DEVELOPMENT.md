# Development Guide

## Available npm Scripts

| Script | Command | Purpose |
|---|---|---|
| `npm run dev` | `next dev` | Start Next.js development server with HMR |
| `npm run build` | `next build` | Compile production standalone build |
| `npm run start` | `next start` | Serve production build |
| `npm run lint` | `eslint .` | Run ESLint across codebase |
| `npm run typecheck` | `tsc --noEmit` | Run strict TypeScript type-checking |
| `npm run payload` | `payload` | Run Payload CLI commands |
| `npm run migrate` | `payload migrate` | Apply pending database migrations |
| `npm run migrate:create` | `payload migrate:create` | Create a new migration from schema diff |
| `npm run seed` | `tsx src/db/seed.ts` | Seed baseline corporate content and users |
| `npm run test` | `vitest run` | Run unit tests (`tests/unit/*.test.ts`) |
| `npm run test:watch` | `vitest` | Run unit tests in watch mode |
| `npm run test:e2e` | `playwright test` | Run end-to-end tests (`tests/e2e/*.spec.ts`) |

---

## Testing Workflow

### Unit Tests (Vitest)

Unit tests cover RBAC permissions, input sanitization, and TOTP MFA encryption:

```bash
npm run test
```

### End-to-End Tests (Playwright)

Ensure the application server is running on `http://127.0.0.1:3000` (or set `PLAYWRIGHT_BASE_URL`), then run:

```bash
npx playwright install chromium   # first time only
npm run test:e2e
```

---

## Code Conventions

- **Route Groups:**
  - `src/app/(frontend)/` — Public corporate website routes & layout (`SiteHeader`, `SiteFooter`)
  - `src/app/(payload)/` — Payload CMS Studio (`/cms-studio`), REST (`/api/cms/*`), and GraphQL (`/api/graphql`)
  - `src/app/api/v1/` — Custom validated application API routes
- **CMS Queries:** Always query via `src/lib/cms-queries.ts` so draft/unapproved content is filtered out and DB unavailability degrades gracefully.
- **Brand Assets:** Never alter `public/brand/zero-and-one-logo.png`. Use `BrandLogo` (`src/components/brand/BrandLogo.tsx`) for consistent lockups.
