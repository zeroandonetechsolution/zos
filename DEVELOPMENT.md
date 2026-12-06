# Development Guide

## Available npm Scripts

| Script | Command | Purpose |
|---|---|---|
| `npm run dev` | `next dev` | Start Next.js development server with HMR |
| `npm run build` | `next build` | Compile production standalone build |
| `npm run start` | `next start` | Serve production build |
| `npm run lint` | `eslint .` | Run ESLint across codebase |
| `npm run typecheck` | `tsc --noEmit` | Run strict TypeScript type-checking |
| `npm run payload` | `payload` | Run ZOS CLI commands |
| `npm run migrate` | `(removed - ZOS runtime schema)` | Apply pending database migrations |
| `npm run migrate:create` | `(removed - ZOS runtime schema):create` | Create a new migration from schema diff |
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

> `npm test` relies on `vitest.config.ts` to limit collection to `tests/unit/**` and `tests/integration/**`. If that config is absent, Vitest also collects Playwright specs and fails; run `npx vitest run tests/unit tests/integration` or restore the config.

---

## Hydration-Safe Rendering

The cinematic background is server-rendered and must produce identical markup on the server and client:

- `src/components/motion/CinematicBackground.tsx` generates stars with `createSeededRandom`, a fixed-seed integer PRNG built from `Math.imul` and bit shifts.
- Every value written into an inline style is rounded to a fixed number of decimal places. Do not use `Math.random()`, `Date.now()`, or engine-sensitive transcendental functions (`Math.sin`, `Math.cos`) for serialized render data.
- Browser-only APIs and viewport-dependent calculations belong in effects after hydration. Do not use `suppressHydrationWarning`, disable SSR, or remove the star field to hide a mismatch.
- Decorative arrays such as `STARS`, `DUST`, and `PARTICLES` are module-level constants so server and client evaluate the same data.

Validation baseline (2026-12-04): typecheck and lint pass, unit/integration tests pass 38/38, `npm run build` succeeds, and Playwright reports no hydration warnings or console errors at 1440×900, 1024×768, 768×1024, and 390×844.

---

## Code Conventions

- **Route Groups:**
  - `src/app/(frontend)/` — Public corporate website routes & layout (`SiteHeader`, `SiteFooter`)
  - `src/app/(payload)/` — ZOS Studio (`/zos`), REST (`/api/cms/*`), and GraphQL (`/api/graphql`)
  - `src/app/api/v1/` — Custom validated application API routes
- **CMS Queries:** Always query via `src/lib/cms-queries.ts` so draft/unapproved content is filtered out and DB unavailability degrades gracefully.
- **Brand Assets:** Never alter `public/brand/zero-and-one-logo.png`. Use `BrandLogo` (`src/components/brand/BrandLogo.tsx`) for consistent lockups.
