# ZERO & ONE — Control Room API Specification (Planning)

**Status:** Phase 1.5 planning (documentation only). No API implemented.  
**Base path:** `/api/control/v1`  
**Auth:** server-side session required unless explicitly noted (signed webhooks/health probes).  
**Format:** JSON; UTF-8; timestamps ISO-8601 UTC.

## Conventions
- Envelope: `{ "data": ..., "error": { "code", "message", "details"? }, "meta"?: { "requestId", "pagination"? } }`
- Pagination: `?limit=25&cursor=` (default limit 25, max 100).
- Filtering/sort: explicit allowlists per endpoint.
- Idempotency: `Idempotency-Key` header for POST create/execute/publish actions.
- Errors: 400 validation, 401 unauthenticated, 403 forbidden, 404 not found, 409 conflict, 429 rate-limited, 500 internal.
- Mutations audit-logged and CSRF/origin protected.

## Auth
- `POST /auth/login` (email,password) -> MFA challenge or session
- `POST /auth/mfa/verify`
- `POST /auth/logout`
- `GET /auth/me`
- `POST /auth/password/reset/request` / `confirm`
- `GET /security/sessions` / `POST /security/sessions/:id/revoke`

## Website Directorate
- `GET/POST /website/pages`
- `GET/PATCH/DELETE /website/pages/:id`
- `POST /website/pages/:id/publish|unpublish|archive|schedule`
- `GET /website/pages/:id/versions` / `POST /website/pages/:id/versions/:vid/restore`
- Same pattern for `products,technologies,research,articles,news,careers,categories,tags`
- `GET/POST /website/navigation` / `GET/PATCH/DELETE /website/navigation/:id`
- `GET/PATCH /website/settings`
- `GET/POST /website/media` (multipart upload) / `GET/PATCH/DELETE /website/media/:id`
- `GET /website/enquiries` / `GET/PATCH /website/enquiries/:id`
- `POST /website/preview-token` (signed, short TTL)

## Company Office
- `GET/PATCH /company/profile`
- CRUD `/company/departments`, `/company/members`, `/company/documents`, `/company/tasks`, `/company/announcements`
- `GET/POST /company/approvals` / `POST /company/approvals/:id/approve|reject`

## Product Directorate
- CRUD `/products/registry`
- CRUD `/products/:id/environments`
- CRUD `/products/:id/releases`
- `GET /products/:id/health`
- CRUD `/products/:id/integrations`

## Infrastructure Directorate
- CRUD `/infrastructure/services`
- CRUD `/infrastructure/incidents`
- `GET /infrastructure/health`
- `GET /infrastructure/deployments` (read-only ingest initially)
- `GET /infrastructure/backups`

## Security & Governance
- CRUD `/security/users` (no password readback)
- CRUD `/security/roles`
- `GET /security/permissions`
- `PATCH /security/roles/:id/permissions`
- `GET /security/audit-events` (read/export only)
- `GET /security/security-events`
- `POST /security/users/:id/revoke-sessions`

## Intelligence & Reports
- CRUD `/reports/definitions`
- `POST /reports/definitions/:id/run`
- `GET /reports/runs/:id`
- `GET /reports/exports/:id`

## Automation Office
- CRUD `/automation/workflows`
- `POST /automation/workflows/:id/run|disable|enable`
- `GET /automation/runs` / `GET /automation/runs/:id`

## Integration Registry
- CRUD `/integrations/apps`
- CRUD `/integrations/webhooks`
- `POST /integrations/webhooks/:id/test` (controlled)
- `GET /integrations/events`
- `POST /webhooks/inbound/:provider` (signature-verified, no user session)

## Compatibility / migration APIs
- Existing public APIs remain: `/api/v1/enquiries`, `/api/v1/search`, `/api/metrics`, Payload `/api/cms/*` until retirement.
- New internal content-read service used by public pages to allow backend swap.
