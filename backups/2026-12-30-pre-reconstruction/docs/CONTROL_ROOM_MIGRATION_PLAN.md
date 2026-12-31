# ZERO & ONE — Control Room Migration Plan

**Status:** Phase 1.5 planning (documentation only). No migration executed.  
**Date:** 2026-12-05

## 1. Migration objective
Replace Payload CMS Studio with Control Room Website Directorate without data loss, route regressions, or unauthorized production changes.

## 2. Preconditions (must be true before any production migration)
- Intended production Vercel project/domain confirmed by owner.
- Intended Neon project/branch/database confirmed by owner.
- Fresh backup/snapshot taken and restore path documented.
- Read-only schema inventory completed on target DB.
- Staging migration rehearsal completed successfully.
- Explicit owner approval for each production write step.

## 3. Current verified state
- Local: Payload schema present (52 tables), initial migration applied, published content exists.
- Production: reported `42P01 relation "users" does not exist` on CMS login; direct prod schema inspection not performed. Vercel/domain identity mismatch documented in Phase 1.
- Existing CMS: 15 collections, 1 initial migration, seed script creates baseline users/settings/content (idempotent checks but mutating).

## 4. Payload capability inventory to replace
| Payload capability | Replacement |
|---|---|
| Admin UI `/cms-studio` | `/control-room` Website Directorate |
| Users/auth | Control Room auth/users (or interim controlled admin user flow) |
| Collections CRUD (pages/products/technologies/research/articles/news/careers/categories/tags/media/enquiries/navigation/site-settings) | Website Directorate modules |
| Draft/versions/publish workflow | Control Room publishing workflow + versions |
| Media upload/S3 | Control Room media service + same bucket policy |
| Audit logs | Control Room append-only audit events |
| SEO fields | Website SEO editor + public metadata mapping |

## 5. Migration phases
### M0 — Inventory (no writes)
- Export schema/collection field map from code.
- Read-only target DB table list/migration rows/counts.
- Inventory media objects and URL references.
- Map every Payload field to destination field.

### M1 — Stabilize existing production (approved, controlled)
- Fix Vercel identity/output-dir/env issue.
- Point correct domain to correct `zos` deployment.
- Backup + run existing Payload migration on correct DB.
- Create admin via scoped method (not blind full seed).
- Verify CMS/public routes.

### M2 — Control Room foundation (code in later phase)
- Add `control_*` tables additively.
- Implement auth/RBAC/audit.
- Build Website Directorate read/write services.

### M3 — Data migration rehearsal (staging)
- Copy prod snapshot to staging.
- Run additive migrations.
- Backfill/import Payload data into Control Room tables (if new tables chosen).
- Verify counts, slugs, relations, media refs, publish states.
- Run public-route parity tests.

### M4 — Production cutover (approved)
- Maintenance window notice.
- Final backup/snapshot.
- Apply additive migrations.
- Migrate/backfill data.
- Switch Control Room writes on; public reads to new source or compatibility layer.
- Verify admin + public routes + search/sitemap/media.

### M5 — Payload retirement (approved, after verification window)
- Keep Payload read-only fallback during observation window.
- Remove `/cms-studio` links, disable legacy writes.
- Remove Payload dependencies/config only after acceptance criteria pass.

## 6. Field mapping rules
- Preserve IDs or maintain old_id->new_id mapping table.
- Preserve slugs, route paths, workflow status, publish dates, SEO fields, relation IDs, media URLs/keys.
- Normalize rich text/markdown fields with explicit renderer compatibility tests.
- Keep audit trail; do not discard migration/source metadata.

## 7. Verification checklist
- Table/row counts match by collection.
- Spot-check every content type and relationship.
- Media assets resolve.
- Public routes return 200 for known published slugs.
- Sitemap/search include expected records.
- Admin create/edit/publish works.
- RBAC denies unauthorized actions.
- Audit events recorded.

## 8. Rollback
- Additive migrations only before cutover.
- No destructive drops until final retirement phase.
- Rollback = restore DB snapshot + redeploy previous app version.
- Keep mapping/backfill scripts idempotent.

## 9. Prohibited shortcuts
- No blind `npm run seed` on production.
- No manual ad-hoc DB edits without script/review.
- No Payload removal before parity verified.
- No production migration without backup and owner approval.
