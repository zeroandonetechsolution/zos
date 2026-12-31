import { zosAudit } from '@/lib/zos/auth';

export type AuditAction =
  | 'auth.login.success'
  | 'auth.login.failed'
  | 'auth.logout'
  | 'auth.mfa.enabled'
  | 'auth.mfa.disabled'
  | 'auth.mfa.failed'
  | 'auth.password.reset'
  | 'content.create'
  | 'content.update'
  | 'content.delete'
  | 'content.workflow.transition'
  | 'content.publish'
  | 'user.create'
  | 'user.update'
  | 'user.role.change'
  | 'user.status.change'
  | 'settings.update'
  | 'navigation.update'
  | 'enquiry.create'
  | 'enquiry.update'
  | 'control_room.access.denied'
  | 'control_room.api.unauthorized'
  | 'control_room.login.success'
  | 'control_room.login.failed'
  | 'control_room.logout'
  | 'control_room.mfa.challenge'
  | 'control_room.mfa.verified'
  | 'control_room.mfa.failed';

export interface AuditEventInput {
  action: AuditAction | string;
  actorId?: string | number | null;
  actorEmail?: string | null;
  actorRole?: string | null;
  resourceType: string;
  resourceId?: string | null;
  summary: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  requestId?: string | null;
  metadata?: Record<string, unknown>;
}

/**
 * Persist an audit event in the proprietary ZOS audit store. The legacy
 * The legacy audit-logs collection is intentionally no longer written to: ZOS
 * owns the audit trail.
 */
export async function recordAuditLog(event: AuditEventInput): Promise<boolean> {
  try {
    await zosAudit({
      actor: event.actorId || event.actorEmail || event.actorRole
        ? {
            id: event.actorId != null ? Number(event.actorId) || undefined : undefined,
            email: event.actorEmail ?? undefined,
            role: event.actorRole ?? undefined,
          }
        : null,
      action: event.action,
      resourceType: event.resourceType,
      resourceId: event.resourceId ?? undefined,
      summary: event.summary,
      requestId: event.requestId ?? undefined,
      ip: event.ipAddress ?? null,
      metadata: {
        ...(event.metadata ?? {}),
        ...(event.userAgent ? { userAgent: event.userAgent.slice(0, 250) } : {}),
      },
    });
    return true;
  } catch (err) {
    console.error('[AUDIT_LOG_ERROR]', err instanceof Error ? err.message : 'unknown');
    return false;
  }
}
