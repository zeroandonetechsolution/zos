# Security Architecture

## Implemented Controls

1. **HTTP Security Headers (`next.config.ts` & `src/middleware.ts`)**
   - `Content-Security-Policy` restricting script, style, font, image, and frame origins
   - `X-Content-Type-Options: nosniff`
   - `X-Frame-Options: SAMEORIGIN`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy` disabling camera, microphone, and geolocation
   - `Strict-Transport-Security` (HSTS) enabled in production (`NODE_ENV=production`)
   - `X-Powered-By` header disabled (`poweredByHeader: false`)

2. **Rate Limiting (`src/middleware.ts` & `src/lib/security/rate-limit.ts`)**
   - Login endpoints (`/api/cms/users/login`): max 5 requests per 15 minutes
   - General API endpoints (`/api/*`): max 120 requests per minute
   - Contact enquiries (`POST /api/v1/enquiries`): max 5 submissions per hour
   - Search (`GET /api/v1/search`): max 60 requests per minute

3. **Input Validation & Sanitization (`src/lib/security/sanitize.ts`)**
   - Zod schema validation on API endpoints
   - `sanitizePlainText()`, `sanitizeSlug()`, `sanitizeHtmlString()`, and `isValidHttpUrl()`

4. **Server-Side RBAC & Account Protection**
   - 5-role hierarchy (`super_admin`, `admin`, `editor`, `author`, `analyst`) checked server-side
   - 5-attempt login lockout (15 minutes)
   - AES-256-GCM encrypted TOTP MFA secrets

5. **Immutable Audit Trail (`src/collections/AuditLogs.ts`)**
   - Append-only log collection; updates and deletions are blocked at the Payload access layer
