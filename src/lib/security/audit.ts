import type { Payload } from 'payload';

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
  | 'enquiry.update';

export interface AuditEventInput {
  payload: Payload;
  action: AuditAction;
  actorId?: string | number | null;
  actorEmail?: string | null;
  actorRole?: string | null;
  resourceType: string;
  resourceId?: string | null;
  summary: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  metadata?: Record<string, unknown>;
}

export async function recordAuditLog(event: AuditEventInput): Promise<void> {
  try {
    await event.payload.create({
      collection: 'audit-logs',
      overrideAccess: true,
      data: {
        action: event.action,
        actorEmail: event.actorEmail ?? 'system',
        actorRole: event.actorRole ?? 'system',
        actor: event.actorId ? Number(event.actorId) || undefined : undefined,
        resourceType: event.resourceType,
        resourceId: event.resourceId ?? undefined,
        summary: event.summary,
        ipAddress: event.ipAddress ?? undefined,
        userAgent: event.userAgent?.slice(0, 250) ?? undefined,
        metadata: event.metadata ?? {},
      },
    });
  } catch (err) {
    console.error('[AUDIT_LOG_ERROR]', err);
  }
}
