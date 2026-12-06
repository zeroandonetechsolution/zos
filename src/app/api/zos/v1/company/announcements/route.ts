import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireZosPermission, zosAudit } from '@/lib/zos/auth';
import { validateZosCsrf } from '@/lib/zos/csrf';
import { getClientIp } from '@/lib/security/rate-limit';
import { ANNOUNCEMENT_STATUSES, createCompanyAnnouncement, deleteCompanyAnnouncement, listCompanyAnnouncements, updateCompanyAnnouncement } from '@/lib/zos/company';

export const dynamic = 'force-dynamic';

const AUDIENCES = ['all', 'directors', 'managers', 'employees'];

function validStatus(value: unknown): string {
  const s = String(value ?? 'draft');
  if (!(ANNOUNCEMENT_STATUSES as readonly string[]).includes(s)) throw new Error('Invalid announcement status.');
  return s;
}
function validAudience(value: unknown): string {
  const s = String(value ?? 'all');
  if (!AUDIENCES.includes(s)) throw new Error('Invalid audience.');
  return s;
}

export async function GET(req: NextRequest) {
  const session = await requireZosPermission(req, 'company.read');
  if (session instanceof Response) return session;
  const items = await listCompanyAnnouncements().catch(() => []);
  return jsonOk({ items });
}

export async function POST(req: NextRequest) {
  const session = await requireZosPermission(req, 'company.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);
  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return jsonError('VALIDATION_ERROR', 'Invalid JSON body.', 400);
  const title = String(body.title ?? '').trim();
  if (title.length < 2) return jsonError('VALIDATION_ERROR', 'Announcement title is required.', 400);
  try {
    const item = await createCompanyAnnouncement({ ...body, title, status: validStatus(body.status), audience: validAudience(body.audience) }, session.user.id);
    await zosAudit({ actor: { id: session.user.id, email: session.user.email, role: session.role }, action: 'company.announcement.create', resourceType: 'company_announcement', resourceId: String(item.id), summary: `Created announcement "${title}"`, ip: getClientIp(req.headers) });
    return jsonOk({ item }, 201);
  } catch (err) {
    return jsonError('CREATE_FAILED', err instanceof Error ? err.message : 'Unable to create announcement.', 400);
  }
}

export async function PATCH(req: NextRequest) {
  const session = await requireZosPermission(req, 'company.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);
  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  const id = Number(body?.id);
  if (!Number.isInteger(id) || id < 1) return jsonError('VALIDATION_ERROR', 'Announcement id is required.', 400);
  try {
    if (body && 'status' in body) body.status = validStatus(body.status);
    if (body && 'audience' in body) body.audience = validAudience(body.audience);
  } catch (err) {
    return jsonError('VALIDATION_ERROR', err instanceof Error ? err.message : 'Invalid announcement.', 400);
  }
  const item = await updateCompanyAnnouncement(id, body ?? {}, session.user.id);
  if (!item) return jsonError('NOT_FOUND', 'Announcement not found.', 404);
  await zosAudit({ actor: { id: session.user.id, email: session.user.email, role: session.role }, action: 'company.announcement.update', resourceType: 'company_announcement', resourceId: String(id), summary: `Updated announcement #${id}`, ip: getClientIp(req.headers) });
  return jsonOk({ item });
}

export async function DELETE(req: NextRequest) {
  const session = await requireZosPermission(req, 'company.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);
  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  const id = Number(body?.id);
  if (!Number.isInteger(id) || id < 1) return jsonError('VALIDATION_ERROR', 'Announcement id is required.', 400);
  const removed = await deleteCompanyAnnouncement(id);
  if (!removed) return jsonError('NOT_FOUND', 'Announcement not found.', 404);
  await zosAudit({ actor: { id: session.user.id, email: session.user.email, role: session.role }, action: 'company.announcement.delete', resourceType: 'company_announcement', resourceId: String(id), summary: `Deleted announcement #${id}`, ip: getClientIp(req.headers) });
  return jsonOk({ deleted: true, id });
}
