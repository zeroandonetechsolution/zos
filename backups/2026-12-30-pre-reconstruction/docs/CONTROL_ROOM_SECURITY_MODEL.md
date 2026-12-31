# ZERO & ONE — Control Room Security Model

**Status:** Phase 1.5 formal planning (documentation only).  
**Date:** 2026-12-05

## 1. Principles
- Deny by default; server-side enforcement only.
- Least privilege; role names are templates, permissions are authoritative.
- No secrets in repo/docs/logs/UI.
- Append-only audit for privileged actions.
- Defense in depth (app + DB + infra).

## 2. Authentication
- Identity: Control Room users (separate from public users; legacy Payload users remain until retirement).
- Credentials: email + strong password (Argon2id preferred; bcrypt acceptable if already standardized). Password policy: min length 12+, breached-password check where feasible, no plaintext storage.
- Login: POST `/api/control/v1/auth/login` with rate limit, lockout/backoff, generic failure messages.
- MFA: mandatory for privileged roles (Super Admin/Admin/Security/Product/Infra managers). TOTP required initially; WebAuthn future. Recovery codes one-time, hashed.
- Step-up auth: recent MFA/session confirmation required for role changes, secret rotation metadata actions, destructive/archive/publish-critical actions.

## 3. Sessions
- Server-side session records (`control_sessions`) with rotation on login/privilege change.
- Cookies: `__Host-control_session`, HttpOnly, Secure in prod, SameSite=Lax (Strict for admin if compatible), path `/`.
- Idle timeout + absolute timeout (proposed 30m idle / 8-12h absolute; final values approved before implementation).
- Session/device listing and remote revoke. Revoke all on password/MFA reset or compromise.
- CSRF: double-submit or synchronizer token for state-changing browser requests; verify Origin/Referer.

## 4. RBAC and granular permissions
- RBAC + permission keys (`module.resource.action`).
- Initial roles: Super Administrator, Administrator, Company Director, Department Manager, Product Manager, Website Manager, Editor, Publisher, Auditor, Read-only Observer.
- Permission examples: `website.pages.read/create/update/publish/archive`, `security.users.manage`, `audit.read`, `infra.incidents.manage`, `products.releases.manage`.
- Scopes: global/module/product/environment/department (future). Evaluated server-side per request.
- UI visibility never grants access; API/service checks mandatory.

## 5. Authorization enforcement points
- Next.js middleware: protect `/control-room` and `/api/control/v1` (auth required except login/mfa/public webhooks with signatures).
- Route handlers/server actions: require authenticated session + permission + scope.
- Service layer: final authorization/business-rule check (defense against missed handler checks).
- DB layer: parameterized queries; least-privilege DB role for app; migration role separate.

## 6. Audit logging
- Append-only `control_audit_events` for all privileged mutations.
- Fields: timestamp, actor id/type/email/role snapshot, action, module, resource type/id, before/after diff (redacted), IP, UA, request/correlation IDs, result.
- No update/delete API. DB protections (trigger/policy) added when table created.
- Audit review UI: filter/search/export only.

## 7. Sensitive operations
Require explicit permission + confirmation + audit; some require step-up MFA/approval:
- User/role/permission changes, session revocation.
- Publish/unpublish/archive/delete content.
- Navigation/site settings/SEO changes.
- Secret metadata changes/integration auth changes.
- Backup/restore actions (future), migration actions.
- Product/infrastructure config changes.

## 8. Data protection
- TLS everywhere (Vercel/HTTPS; DB TLS).
- Encryption at rest by providers (Neon/storage) + app-level encryption for MFA secrets/sensitive tokens where stored.
- PII minimization in enquiries/company records; redact logs.
- No secrets in audit diffs/exports.

## 9. API/security controls
- Input validation (Zod) on all Control Room APIs.
- Output encoding/escaping by React; sanitize rich text/html allowlist.
- Rate limits: login, MFA, password reset, general API, webhooks.
- CORS restricted to known origins; CSRF/origin checks for browser mutations.
- Idempotency for retried mutations.
- Secure headers (CSP, HSTS, XFO/frame-ancestors, nosniff, referrer, permissions-policy).

## 10. Infrastructure/secrets
- Secrets in Vercel/env/secret manager; never committed.
- Separate prod/staging/dev secrets.
- Rotate exposed credentials immediately via provider dashboards.
- Least-privilege tokens for Vercel/GitHub/Neon/B2/product APIs.
- Backups encrypted; restore tested.

## 11. Threats & mitigations (summary)
| Threat | Mitigation |
|---|---|
| Broken access control | server-side RBAC/permission checks, tests, deny default |
| Credential stuffing | rate limit, lockout, MFA, strong passwords |
| Session hijack | secure cookies, rotation, revoke, short TTL |
| CSRF | origin checks + CSRF tokens |
| XSS | React escaping, CSP, rich-text sanitization |
| Injection | parameterized queries, Zod validation |
| Secret leakage | env/secret manager, redaction, no logs/docs |
| Audit tampering | append-only model + DB constraints |
| Supply chain | dependency audit/updates in approved phase |

## 12. Verified current gaps (must carry into Phase 2+)
- MFA helpers exist but end-to-end enforcement not verified.
- In-memory rate limiting (not distributed).
- CMS errors masked as null/[].
- Metrics endpoint auth optional.
- Missing vitest config (test safety).
- Local `.env` files exist (gitignored) — operational risk.
