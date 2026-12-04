# Troubleshooting Guide

## 1. `next/font` error during `npm run build` (`EAI_AGAIN fonts.googleapis.com`)

**Cause:** `next/font/google` fetches Google Fonts over HTTPS at build time. Build environments without outbound network access will fail font fetching.  
**Fix:** Ensure outbound HTTPS access to `fonts.googleapis.com` and `fonts.gstatic.com` during `npm run build`.

---

## 2. `connect ECONNREFUSED 127.0.0.1:5432`

**Cause:** PostgreSQL is not running or `DATABASE_URI` in `.env` points to the wrong host/port.  
**Fix:**
- Start PostgreSQL: `docker compose up -d postgres` or `sudo service postgresql start`
- Verify `DATABASE_URI` in `.env` matches your database credentials.

---

## 3. Payload CMS Studio (`/cms-studio`) shows missing component errors

**Cause:** The Payload import map is outdated or missing.  
**Fix:** Regenerate the import map and rebuild:
```bash
npx payload generate:importmap
npm run build
```

---

## 4. Database tables missing or schema mismatch

**Cause:** Payload migrations have not been applied.  
**Fix:**
```bash
npm run migrate
npm run seed
```

---

## 5. `npm install` shows `EBADENGINE` warning for Node version

**Cause:** Payload 3.94.x declares `^22.23.5 || ^24.22.3 || >=26.13.1`.  
**Resolution:** Node v24.21.0+ runs cleanly; upgrade to `>=24.22.3` if you wish to silence the npm warning.

---

## 6. React hydration mismatch on `<span data-cosmic-star>`

**Cause:** The star field previously derived positions, sizes, and animation values from `Math.sin()` and wrote full-precision floats into inline styles. Transcendental math is not guaranteed to be bit-identical across JavaScript engines, so a Node/Vercel server render and the browser could differ by a few floating-point digits. React then reported mismatched `style` attributes during hydration.

**Fix:** `src/components/motion/CinematicBackground.tsx` now uses `createSeededRandom`, a fixed-seed integer PRNG based on `Math.imul` and bit shifts, and rounds every serialized value to a fixed number of decimals. SSR and initial client HTML are identical; no `suppressHydrationWarning`, SSR opt-out, or star removal is used.

**Prevention:** Do not use `Math.random()`, `Date.now()`, or `Math.sin`/`Math.cos` to generate render-time style data. Keep decorative datasets deterministic and module-level, and put browser-only calculations in effects. Verify with a production browser check that console hydration warnings are zero and the SSR/client star markup matches.

---

## 7. `npm test` runs Playwright specs and fails with `test.describe()`

**Cause:** `npm test` is `vitest run`. The repository's `vitest.config.ts` scopes Vitest to `tests/unit/**` and `tests/integration/**`. If that config is missing, Vitest also collects `tests/e2e/**`, where Playwright's `test.describe()` is invalid.

**Fix:** Restore `vitest.config.ts` or run the scoped suites explicitly:

```bash
npx vitest run tests/unit tests/integration
```

Run Playwright specs separately with `npm run test:e2e`.
