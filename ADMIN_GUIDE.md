# Administration & RBAC Guide

## Role Hierarchy

Implemented in `src/lib/rbac.ts` and enforced server-side on Payload collections and API routes:

| Role | Key | Capabilities |
|---|---|---|
| **Super Admin** | `super_admin` | Full system control, user/role management, site settings, audit log inspection |
| **Admin** | `admin` | Content management, publishing, enquiry triage, user administration |
| **Editor** | `editor` | Review, approve, and publish editorial content across collections |
| **Author** | `author` | Create and edit drafts, submit content for review |
| **Analyst** | `analyst` | Read-only access to CMS analytics, enquiries, and dashboards |

---

## Authentication & Account Lockout

Configured in `src/collections/Users.ts`:
- **Token Expiration:** 8 hours (`tokenExpiration: 28800`)
- **Brute-Force Protection:** 5 failed attempts trigger a 15-minute account lock (`maxLoginAttempts: 5`, `lockTime: 900000`)
- **Cookies:** `sameSite: 'Lax'`, `secure: true` in production

---

## Multi-Factor Authentication (TOTP)

TOTP MFA utilities in `src/lib/security/totp.ts` generate RFC 6238-compatible secrets, QR codes (`qrcode`), and encrypt stored secrets using **AES-256-GCM** keyed by `MFA_ENCRYPTION_KEY`.

---

## Audit Logging

All security-sensitive actions (enquiries, auth events, administrative actions) are recorded in the `audit-logs` collection (`src/collections/AuditLogs.ts`) via `recordAuditLog()` (`src/lib/security/audit.ts`). Update and delete operations on `audit-logs` are denied for all users to preserve forensic integrity.
