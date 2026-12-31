import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireZosPermission, zosAudit } from '@/lib/zos/auth';
import { validateZosCsrf } from '@/lib/zos/csrf';
import { getClientIp } from '@/lib/security/rate-limit';
import {
  AUTOMATION_TASKS,
  createAutomation,
  deleteAutomation,
  listAutomationRuns,
  listAutomations,
  updateAutomation,
  type AutomationTask,
} from '@/lib/zos/automation';

export const dynamic = 'force-dynamic';

function validTask(value: unknown): value is AutomationTask {
  return typeof value === 'string' && value in AUTOMATION_TASKS;
}

export async function GET(req: NextRequest) {
  const session = await requireZosPermission(req, 'automation.read');
  if (session instanceof Response) return session;
  const [items, runs] = await Promise.all([listAutomations(), listAutomationRuns(50)]);
  return jsonOk({ items, runs, tasks: AUTOMATION_TASKS });
}

export async function POST(req: NextRequest) {
  const session = await requireZosPermission(req, 'automation.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);

  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return jsonError('VALIDATION_ERROR', 'Invalid JSON body.', 400);
  const name = String(body.name ?? '').trim();
  if (name.length < 2) return jsonError('VALIDATION_ERROR', 'Automation name is required.', 400);
  if (!validTask(body.task)) return jsonError('VALIDATION_ERROR', 'Unknown automation task.', 400);
  const interval = Number(body.interval_minutes ?? 60);
  if (!Number.isInteger(interval) || interval < 1 || interval > 525600) return jsonError('VALIDATION_ERROR', 'Interval must be between 1 and 525600 minutes.', 400);

  const item = await createAutomation({ name, task: body.task, interval_minutes: interval, enabled: body.enabled !== false });
  await zosAudit({
    actor: { id: session.user.id, email: session.user.email, role: session.role },
    action: 'automation.create', resourceType: 'automation', resourceId: String(item.id),
    summary: `Created automation "${name}" (${body.task} every ${interval}m)`, ip: getClientIp(req.headers),
  });
  return jsonOk({ item }, 201);
}

export async function PATCH(req: NextRequest) {
  const session = await requireZosPermission(req, 'automation.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);

  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  const id = Number(body?.id);
  if (!Number.isInteger(id) || id < 1) return jsonError('VALIDATION_ERROR', 'Automation id is required.', 400);

  const patch: { name?: string; task?: string; interval_minutes?: number; enabled?: boolean } = {};
  if (body && body.name !== undefined) patch.name = String(body.name).trim();
  if (body && body.task !== undefined) {
    if (!validTask(body.task)) return jsonError('VALIDATION_ERROR', 'Unknown automation task.', 400);
    patch.task = body.task;
  }
  if (body && body.interval_minutes !== undefined) {
    const interval = Number(body.interval_minutes);
    if (!Number.isInteger(interval) || interval < 1 || interval > 525600) return jsonError('VALIDATION_ERROR', 'Invalid interval.', 400);
    patch.interval_minutes = interval;
  }
  if (body && body.enabled !== undefined) patch.enabled = body.enabled === true;

  const item = await updateAutomation(id, patch);
  if (!item) return jsonError('NOT_FOUND', 'Automation not found or no changes supplied.', 404);
  await zosAudit({
    actor: { id: session.user.id, email: session.user.email, role: session.role },
    action: 'automation.update', resourceType: 'automation', resourceId: String(id),
    summary: `Updated automation "${item.name}"`, ip: getClientIp(req.headers), metadata: { fields: Object.keys(patch) },
  });
  return jsonOk({ item });
}

export async function DELETE(req: NextRequest) {
  const session = await requireZosPermission(req, 'automation.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);

  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  const id = Number(body?.id);
  if (!Number.isInteger(id) || id < 1) return jsonError('VALIDATION_ERROR', 'Automation id is required.', 400);

  const removed = await deleteAutomation(id);
  if (!removed) return jsonError('NOT_FOUND', 'Automation not found.', 404);
  await zosAudit({
    actor: { id: session.user.id, email: session.user.email, role: session.role },
    action: 'automation.delete', resourceType: 'automation', resourceId: String(id),
    summary: `Deleted automation #${id}`, ip: getClientIp(req.headers),
  });
  return jsonOk({ deleted: true, id });
}
