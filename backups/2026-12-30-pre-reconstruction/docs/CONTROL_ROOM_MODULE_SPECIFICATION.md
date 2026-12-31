# ZERO & ONE — Control Room Module Specification

**Status:** Phase 1.5 formal planning (documentation only).  
**Date:** 2026-12-05

## Scope labels
- **MVP-Replace:** required to replace current CMS Studio/public-admin needs.
- **Phase-Next:** company/product/infra expansion after foundation.
- **Future:** advanced capabilities; only after prerequisites.

## Current CMS capability baseline (verified)
Payload collections: `users, pages, products, technologies, research, articles, news, careers, categories, tags, media, enquiries, navigation, site-settings, audit-logs`. Existing admin: `/cms-studio`. Existing public CMS-driven routes: home/about/technology/products/research/insights/newsroom/careers + sitemap/search + contact enquiry capture.

## 01. Command Centre
- **Purpose:** single operational overview for leadership/admins.
- **Features:** ecosystem health cards (website, CMS/content, products, infra, security), recent audit/activity feed, pending approvals, failed jobs/deploy alerts, publish queue, quick actions, customizable widgets, date-range filters. (MVP: basic status + activity + pending approvals; Future: advanced widgets).
- **User roles:** Super Admin, Administrator, Company Director, Department Manager (scoped), Product Manager (scoped), Auditor (read), Read-only Observer.
- **Permissions:** `dashboard.read`, `dashboard.widgets.manage`, `audit.read`, `approvals.read`.
- **Data ownership:** read-model only; no source-of-truth mutations except widget preferences.
- **APIs:** `GET /api/control/v1/dashboard/summary`, `/widgets`, `PATCH /widgets`.
- **Dependencies:** audit, website, products, infra, automation, integrations modules.
- **Security:** server-side authz; no sensitive secret values; aggregate-only.
- **Testing:** authz tests, widget CRUD, empty/error states, data-source unavailability handling.
- **Acceptance criteria:** authorized user sees accurate available metrics; unavailable sources shown as unavailable (not fabricated); no unauthenticated access.

## 02. Website Directorate (CMS replacement)
- **Purpose:** full replacement for Payload CMS Studio.
- **Features:**
  - **Pages:** create/edit/preview/archive pages, templates, hierarchy, route path, SEO/OG/canonical/noindex, draft/review/approved/scheduled/published/archived, version history/restore. (MVP-Replace)
  - **Content types:** products, technologies, research, articles, newsroom, careers, categories, tags, enquiries (review/status). (MVP-Replace)
  - **Navigation:** header/footer locations, nested items, ordering, visibility, internal/external links. (MVP-Replace)
  - **Media:** upload/list/search/replace/archive, alt/caption/category/metadata, image sizes/thumbnails, storage usage, access-controlled operations. (MVP-Replace)
  - **Site settings:** brand/company/contact/social/SEO defaults/robots/sitemap/announcement settings. (MVP-Replace)
  - **Publishing workflow:** draft→review requested→approved→scheduled→published/archived; permission checks + audit. (MVP-Replace)
  - **Preview:** draft preview links with signed short-lived token. (Phase-Next)
- **User roles:** Super Admin, Administrator, Website Manager, Editor, Publisher, Auditor, Read-only Observer.
- **Permissions:** `website.pages.read/create/update/publish/archive/delete`, same pattern for each content type, `navigation.manage`, `media.manage`, `settings.manage`, `enquiries.read/update`, `workflow.approve`.
- **Data ownership:** website domain tables/content records, media metadata; object bytes in storage.
- **APIs:** `/api/control/v1/website/{pages,products,technologies,research,articles,news,careers,categories,tags,navigation,media,settings,enquiries}` + `/publish`, `/versions`, `/preview`.
- **Dependencies:** auth/RBAC, audit, storage, jobs (scheduled publish), public read service.
- **Security:** strict RBAC, validation/sanitization, safe rich-text/media handling, signed preview URLs, audit all mutations.
- **Testing:** CRUD/workflow/permission tests, slug uniqueness, publish scheduling, public route parity, media upload/replace.
- **Acceptance criteria:** every existing CMS Studio capability used by site is available; public routes render equivalent published content; Payload not required for daily website ops.

## 03. Company Office
- **Purpose:** internal company administration.
- **Features:** company profile, departments, members directory, org structure, internal announcements, documents/policies metadata, operational tasks, approval requests, activity history. (Phase-Next; minimal profile/registry can start in MVP company shell). **Exclude initial:** payroll, financial accounting, HR legal/payroll workflows.
- **User roles:** Super Admin, Administrator, Company Director, Department Manager, Read-only Observer, Auditor.
- **Permissions:** `company.profile.manage`, `departments.manage`, `members.read/manage`, `documents.manage`, `tasks.manage`, `approvals.request/approve`.
- **Data ownership:** company domain tables and document metadata (files in storage).
- **APIs:** `/api/control/v1/company/{profile,departments,members,documents,tasks,announcements,approvals}`.
- **Dependencies:** auth, audit, storage, automation/notifications.
- **Security:** PII minimization, role-scoped access, document access controls, audit.
- **Testing:** role scoping, approval flow, document metadata permissions, pagination.
- **Acceptance criteria:** company records managed with RBAC and audit; no payroll/accounting assumptions.

## 04. Product Directorate
- **Purpose:** central registry and lifecycle view for ZERO & ONE products.
- **Features:** product registry, ownership, lifecycle/stage, environments, releases/changelog metadata, docs links, API registry refs, integration status, health indicators, product-level activity/permissions. Initial registry: HUMANITY LINK, Miracle Lamp, future products. (Phase-Next)
- **User roles:** Super Admin, Administrator, Company Director, Product Manager, Auditor, Read-only Observer.
- **Permissions:** `products.read/create/update`, `products.environments.manage`, `products.releases.manage`, `products.integrations.manage`, scoped by product.
- **Data ownership:** product metadata/registry only; product-owned operational data remains external.
- **APIs:** `/api/control/v1/products/{registry,environments,releases,health,integrations}`.
- **Dependencies:** integration registry, infra health, auth/audit.
- **Security:** no direct product DB credentials; least-privilege service tokens; scoped product permissions.
- **Testing:** registry CRUD, scoped access, health snapshot ingestion, release timeline.
- **Acceptance criteria:** all active products registered with owner/env/release/status and auditable changes.

## 05. Infrastructure Directorate
- **Purpose:** operational visibility (read-mostly initially).
- **Features:** server/service/environment registry, app/db/storage health indicators, backup status, deployment history, error/incident records, maintenance records, resource usage snapshots. (Phase-Next/expansion). No remote destructive commands.
- **User roles:** Super Admin, Administrator, Product Manager (read scoped), Auditor, Read-only Observer.
- **Permissions:** `infra.read`, `infra.registry.manage`, `infra.incidents.manage`, `infra.integrations.read`.
- **Data ownership:** infra registry/snapshots/incidents metadata.
- **APIs:** `/api/control/v1/infrastructure/{servers,services,environments,health,backups,deployments,incidents,maintenance}`.
- **Dependencies:** integration adapters (Vercel/GitHub/Neon/storage), automation/jobs.
- **Security:** read-only tokens initially; no shell/SQL execution; audit all config changes.
- **Testing:** adapter contract tests, health snapshot normalization, incident workflow.
- **Acceptance criteria:** verified status visibility for configured systems; unavailable integrations clearly marked.

## 06. Security & Governance
- **Purpose:** identity, access, audit, approvals, security operations.
- **Features:** user admin, roles, granular permissions, MFA, session/device visibility, login history, access revocation, security alerts, append-only audit events, approval workflows, sensitive-action confirmation, security config. (Foundation MVP for admin; advanced reviews Future)
- **User roles:** Super Admin, Administrator (limited), Auditor, Read-only Observer.
- **Permissions:** `security.users.manage`, `roles.manage`, `permissions.manage`, `sessions.revoke`, `audit.read/export`, `security.events.read`, `approvals.manage`.
- **Data ownership:** identity/RBAC/audit/security-event tables.
- **APIs:** `/api/control/v1/security/{users,roles,permissions,sessions,mfa,audit-events,security-events,approvals}`.
- **Dependencies:** all modules emit audit events.
- **Security:** deny-by-default, MFA for privileged roles, append-only audit, step-up auth for critical actions.
- **Testing:** permission matrix tests, MFA/session flows, audit immutability, access revocation.
- **Acceptance criteria:** no privileged action without server-side authorization and audit record.

## 07. Intelligence & Reports
- **Purpose:** verified reporting across modules.
- **Features:** company/website/product/infra/security/automation reports, scheduled reports, exports, date comparisons, custom widgets. (Future; basic KPI read models after data sources exist)
- **User roles:** Super Admin, Administrator, Company Director, Auditor, Read-only Observer, scoped managers.
- **Permissions:** `reports.read`, `reports.create`, `reports.export`, `reports.schedule`.
- **Data ownership:** report definitions/snapshots/export metadata; reads source domains.
- **APIs:** `/api/control/v1/reports/{definitions,runs,exports,schedules}`.
- **Dependencies:** all source modules, jobs.
- **Security:** scoped data access, PII-safe exports, audited exports.
- **Testing:** metric correctness against fixtures, export authorization, schedule execution.
- **Acceptance criteria:** reports only show verified/ labeled data; no estimated data presented as fact.

## 08. Automation Office
- **Purpose:** controlled workflows and scheduled operations.
- **Features:** workflow builder, event triggers, schedules, conditions, approval steps, webhooks, execution history, retries, failure notifications/logs. (Future; minimal scheduled publish/jobs first)
- **User roles:** Super Admin, Administrator, Website Manager (limited), Product Manager (limited).
- **Permissions:** `automation.read/create/update/run/approve/disable`.
- **Data ownership:** workflow definitions, executions, execution logs.
- **APIs:** `/api/control/v1/automation/{workflows,runs,triggers,schedules}`.
- **Dependencies:** jobs queue, audit, integrations, module events.
- **Security:** permission boundaries per action, no arbitrary code execution, step-up confirmation, limits/timeouts.
- **Testing:** idempotency, retry/backoff, approval gates, failure paths.
- **Acceptance criteria:** every run logged/auditable; failed jobs visible; no unauthorized action execution.

## 09. Integration Registry
- **Purpose:** manage external/internal integration metadata and health.
- **Features:** app registry, API endpoints, webhooks, auth metadata, scopes, status/health, version tracking, docs, error history. (Phase-Next foundation)
- **User roles:** Super Admin, Administrator, Product Manager (scoped), Auditor.
- **Permissions:** `integrations.read/create/update/delete`, `webhooks.manage`, `secrets.metadata.manage`.
- **Data ownership:** integration metadata/webhook/event logs; secrets in secret manager only.
- **APIs:** `/api/control/v1/integrations/{apps,endpoints,webhooks,events,health}`.
- **Dependencies:** security/secret store, automation, infra/product modules.
- **Security:** secret values never re-displayed; signed webhooks; least privilege scopes.
- **Testing:** signature verification, secret redaction, connection health checks.
- **Acceptance criteria:** integrations auditable and operable without exposing secrets.

## Cross-module initial replacement scope (Phase 2-3)
Must-have before Payload retirement: Website Directorate + Security/Governance foundation + Command Centre basic status + audit + media/storage + public route parity + migration verification.
