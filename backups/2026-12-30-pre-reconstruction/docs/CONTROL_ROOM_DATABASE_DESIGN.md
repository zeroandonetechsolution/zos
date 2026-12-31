# ZERO & ONE — Control Room Database Design

**Status:** Phase 1.5 formal planning (documentation only). No DB objects created/modified.  
**Date:** 2026-12-05

## 1. Verified existing schema (repo/migration evidence)
Source: `src/migrations/20261130_092028_initial.ts` + local read-only DB verification (52 tables present, `payload_migrations` has `20261130_092028_initial` batch 1). Production schema is **UNVERIFIED** (reported symptom: `users` relation missing).

### Existing Payload collections/globals
- Collections (15): `users`, `pages`, `products`, `technologies`, `research`, `articles`, `news`, `careers`, `categories`, `tags`, `media`, `enquiries`, `navigation`, `site-settings`, `audit-logs`.
- Globals: none configured in `payload.config.ts` (`site-settings` is a collection with `key='default'`).
- Upload/media: `media` + `media_sizes` tables; local static dir and optional S3 storage.

### Existing table families (verified local/migration)
- Core: `users`, `users_sessions`, `pages`, `products`, `technologies`, `research`, `articles`, `news`, `careers`, `categories`, `tags`, `media`, `enquiries`, `navigation`, `site_settings`, `audit_logs`.
- Version tables: `*_v` for versioned collections (`pages_v`, `products_v`, `technologies_v`, `research_v`, `articles_v`, `_news_v`, `careers_v`) plus version/locales relation tables.
- Relationship/array tables: `products_features`, `products_architecture_layers`, `products_demonstrations`, `products_rels`, `technologies_capabilities`, `technologies_rels`, `research_authors`, `research_rels`, `articles_rels`, `pages_highlights`, `navigation_items`, `navigation_items_children`, `site_settings_social_links`, etc.
- Payload system: `payload_locked_documents`, `payload_locked_documents_rels`, `payload_preferences`, `payload_preferences_rels`, `payload_migrations`, `payload_kv`.

### Existing relationships (high level)
- `products.related_technology` -> technologies; `products.screenshots/heroImage` -> media.
- `technologies.related_products` -> products.
- `research/articles` relations to categories/tags/media; articles/news/research/pages products/tech/careers have authors/approvedBy relations to users where configured.
- `pages.heroImage`, `news.featuredImage`, `research.featuredImage/publicationDocument` -> media.
- `navigation` and `site-settings` store structured JSON-like rows via arrays/tables.

### Existing user/role/audit model
- `users`: auth fields (email/hash/salt/login attempts/lock), `full_name`, `role` enum (`super_admin,admin,content_manager,editor,publisher`), `account_status` (`active,suspended,locked`), MFA fields (`mfa_enabled`, `mfa_secret_encrypted`), reset token fields, timestamps.
- `audit_logs`: `action, actor, actor_email, actor_role, resource_type, resource_id, summary, ip_address, user_agent, metadata(jsonb)`, timestamps. Append-only by Payload access (app-level); not DB-trigger enforced.

## 2. Proposed Control Room schema (namespaced, future)
Naming: `control_*` for platform core; module tables prefixed by domain (`website_*` new only where not reusing, `company_*`, `product_*`, `infra_*`, `automation_*`, `integration_*`). No table creation in Phase 1.5.

### Identity / RBAC
- `control_users` (id uuid, email citext unique, full_name, status, password_hash, last_login_at, created_at, updated_at)
- `control_roles` (id, slug unique, name, description, is_system, created_at)
- `control_permissions` (id, key unique e.g. `website.pages.publish`, module, description)
- `control_role_permissions` (role_id FK, permission_id FK, unique)
- `control_user_roles` (user_id FK, role_id FK, scope_type, scope_id nullable, unique)
- `control_sessions` (id, user_id FK, refresh_token_hash, ip, user_agent, device_label, created_at, expires_at, revoked_at)
- `control_mfa_methods` (id, user_id FK, type totp/webauthn/recovery, secret_encrypted, enabled_at, last_used_at)
- `control_password_resets` (id, user_id FK, token_hash, expires_at, used_at)

### Security/Governance
- `control_audit_events` (id uuid, occurred_at, actor_user_id nullable, actor_type, actor_email, actor_role_snapshot, action, module, resource_type, resource_id, correlation_id, request_id, ip, user_agent, before_json, after_json, metadata_json, immutable)
- `control_security_events` (id, occurred_at, type, severity, user_id nullable, ip, user_agent, details_json)
- `control_approval_requests` (id, module, resource_type, resource_id, action, status, requested_by, decided_by, requested_at, decided_at, reason)

### Website Directorate (replacement model)
Option A (preferred for migration): adapt/migrate existing Payload content tables behind new service layer. Option B: new `website_*` tables with mapped import. Decision at Phase 2 after field/relationship inventory.
- `website_pages`, `website_page_versions`, `website_content_blocks` (or typed tables), `website_navigation`, `website_navigation_items`, `website_settings`, `website_media_assets`, `website_publish_jobs`, `website_redirects` (future).
- Preserve slugs, workflow states, SEO fields, publish dates, relations, media references.

### Company Office
- `company_departments`, `company_members`, `company_documents`, `company_tasks`, `company_announcements`, `company_approvals` (or shared approvals).

### Product Directorate
- `product_registry`, `product_environments`, `product_releases`, `product_docs`, `product_integrations`, `product_health_snapshots`.

### Infrastructure Directorate
- `infra_services`, `infra_environments`, `infra_servers` (optional), `infra_deployments`, `infra_incidents`, `infra_maintenance`, `infra_backups`, `infra_health_snapshots`.

### Automation / Integrations
- `automation_workflows`, `automation_triggers`, `automation_runs`, `automation_run_logs`.
- `integration_apps`, `integration_endpoints`, `integration_webhooks`, `integration_events`, `integration_deliveries`.

## 3. Indexing strategy (proposed)
- Unique: emails, role slugs, permission keys, content slugs, navigation location keys as applicable.
- Lookup indexes: foreign keys, `status`, `workflow_status`, `published_at`, `occurred_at`, `resource_type+resource_id`, `correlation_id`, `module+action`.
- Full-text/search (later): GIN/trigram on titles/names/summary fields; avoid unindexed admin table scans.
- Audit/events: BRIN/index by occurred_at + btree by resource/action.

## 4. Data ownership rules
- Control Room owns `control_*`, `company_*`, `infra_*`, `automation_*`, `integration_*` and new website governance tables.
- Website content canonical ownership moves from Payload to Control Room only after verified migration.
- Product operational data remains owned by product systems; Control Room stores registry/metadata/snapshots.
- Media bytes owned by object storage; DB owns metadata and references.

## 5. Migration dependencies / strategy
1. Inventory Payload collections/fields/relations/media refs (Phase 2).
2. Freeze schema naming and ID strategy (UUID vs integer) before new tables.
3. Introduce Control Room tables additively (no Payload table drops).
4. Dual-read compatibility layer for website content.
5. Backfill/migrate content with scripts + checksums/counts.
6. Switch writes to Control Room; keep Payload read-only fallback during verification window.
7. Retire Payload only after acceptance.

## 6. Verified / proposed / unverified
- **Verified:** existing Payload tables/collections/migration/local DB state.
- **Proposed:** all `control_*`/module tables above.
- **Unverified:** production DB schema, production row counts, media object inventory, Neon target identity.
