# Control Room Role & Permission Matrix (Phase 2.2)

**Status:** Implemented as code-aligned policy (local). Not a production authorization change approval beyond code review.  
**Date:** 2026-12-05

## Architecture decision (reconciliation)
The Phase 2.1 report noted a naming mismatch. **No silent replacement was made.** The authoritative model is the approved Phase 1.5 architecture role set. The Phase 2.1 responsibility names are mapped below as responsibilities/scope labels, not new DB roles.

| Requested responsibility (Phase 2.1 prompt) | Approved Control Room role | Notes |
|---|---|---|
| Owner | Super Administrator (governance boundary) | "Owner" is an organizational authority boundary; no separate owner account created. Super Administrator is highest technical role. Any owner-only break-glass process requires explicit owner approval. |
| Super Administrator | Super Administrator | Approved. |
| Company Administrator | Administrator / Company Director (by scope) | Company-wide admin maps to Administrator; company business governance maps to Company Director. Final split enforced by permissions. |
| Directorate Administrator | Department Manager | Directorate/department scope; limited permissions. |
| Product Administrator | Product Manager | Product registry/release/integration scope. |
| Security Officer | Administrator (security permissions) / Auditor (read-only) | Security-sensitive operations require `security.manage` + audit; read-only security review maps to Auditor. Dedicated `security_officer` role can be added additively later if approved. |
| Infrastructure Administrator | Administrator or Product Manager (limited) + `infrastructure.manage` | Current matrix grants infra read/manage only to approved roles with explicit permission; no separate role added. |
| Intelligence Analyst | Read-only Observer / Auditor / Company Director (read) | Read/report access via `dashboard.read`/audit/read permissions; no mutation permissions. |
| Automation Administrator | Administrator (current) | Automation manage permission exists; dedicated role can be added additively if approved. |
| Auditor | Auditor | Approved, read/audit focused. |
| Read-only Observer | Read-only Observer | Approved. |

## Approved roles (authoritative)
1. Super Administrator (`super_admin`)
2. Administrator (`admin`)
3. Company Director (`company_director`)
4. Department Manager (`department_manager`)
5. Product Manager (`product_manager`)
6. Website Manager (`website_manager`)
7. Editor (`editor`)
8. Publisher (`publisher`)
9. Auditor (`auditor`)
10. Read-only Observer (`read_only_observer`)

## Legacy Payload role compatibility
| Payload role | Control Room role |
|---|---|
| super_admin | super_admin |
| admin | admin |
| content_manager | website_manager |
| editor | editor |
| publisher | publisher |

## Permission definitions
- `dashboard.read` — view Control Room dashboard.
- `website.read/create/update/publish` — Website Directorate/content operations.
- `company.read/manage` — company records.
- `products.read/manage` — product registry/releases/integrations.
- `infrastructure.read/manage` — infrastructure visibility/config.
- `security.read/manage` — security/governance/admin actions.
- `audit.read` — view audit records.
- `automation.read/manage` — automation workflows/runs.
- `integrations.read/manage` — integration registry.
- `settings.read/manage` — Control Room settings.

## Module access matrix (server-enforced target)
| Module | Required permission |
|---|---|
| Command Centre `/control-room/dashboard` | `dashboard.read` |
| Website Directorate | `website.read` |
| Company Office | `company.read` |
| Product Directorate | `products.read` |
| Infrastructure | `infrastructure.read` |
| Security & Governance | `security.read` |
| Intelligence & Reports | `dashboard.read` (read-only reporting; tighten later) |
| Automation Office | `automation.read` |
| Integration Registry | `integrations.read` |
| Settings | `settings.read` |

## Sensitive actions (must be server-side + audited)
- Role/permission/user changes: `security.manage` (Super Admin/Admin only in current map) + audit event.
- Publish/archive/delete content: `website.publish`/specific action permission + audit.
- Security settings/MFA reset/revocation: `security.manage` + audit.
- Infrastructure/integration/automation mutations: corresponding `*.manage` + audit.
- Destructive actions: confirmation + approval workflow in future phases.

## Privilege boundaries
- No permission granted by client-side state/navigation.
- Server-side session + RBAC check required for every protected page and API.
- Super Admin/Admin are privileged; MFA enforcement required when end-to-end flow is complete (currently blocked by session-bound MFA state storage).
- Auditor/Read-only Observer have no mutation permissions.

## Unresolved owner-level decisions
- Whether a dedicated `owner` technical role is required vs governance policy over `super_admin`.
- Whether dedicated `security_officer` and `automation_admin` roles should be added as additive roles.
- MFA recovery-code storage and session-bound MFA verification require additive DB migration (not executed).
