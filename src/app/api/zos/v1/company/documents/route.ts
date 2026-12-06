import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireZosPermission, zosAudit } from '@/lib/zos/auth';
import { validateZosCsrf } from '@/lib/zos/csrf';
import { getClientIp } from '@/lib/security/rate-limit';
import { DOCUMENT_STATUSES, createCompanyDocument, deleteCompanyDocument, listCompanyDocuments, updateCompanyDocument } from '@/lib/zos/company';

export const dynamic = 'force-dynamic';

function status(value: unknown): string {
  const s = String(value ?? 'draft');
  if (!(DOCUMENT_STATUSES as readonly string[]).includes(s)) throw new Error('Invalid document status.');
  return s;
}

export async function GET(req: NextRequest) {
  const session = await requireZosPermission(req, 'company.read');
  if (session instanceof Response) return session;
  const items = await listCompanyDocuments().catch(() => []);
  return jsonOk({ items });
}

export async function POST(req: NextRequest) {
  const session = await requireZosPermission(req, 'company.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);
  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return jsonError('VALIDATION_ERROR', 'Invalid JSON body.', 400);
  const title = String(body.title ?? '').trim();
  if (title.length < 2) return jsonError('VALIDATION_ERROR', 'Document title is required.', 400);
  try {
    const item = await createCompanyDocument({ ...body, title, status: status(body.status) }, session.user.id);
    await zosAudit({ actor: { id: session.user.id, email: session.user.email, role: session.role }, action: 'company.document.create', resourceType: 'company_document', resourceId: String(item.id), summary: `Created internal document "${title}"`, ip: getClientIp(req.headers) });
    return jsonOk({ item }, 201);
  } catch (err) {
    return jsonError('CREATE_FAILED', err instanceof Error ? err.message : 'Unable to create document.', 400);
  }
}

export async function PATCH(req: NextRequest) {
  const session = await requireZosPermission(req, 'company.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);
  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  const id = Number(body?.id);
  if (!Number.isInteger(id) || id < 1) return jsonError('VALIDATION_ERROR', 'Document id is required.', 400);
  if (body && 'status' in body) {
    try { body.status = status(body.status); } catch { return jsonError('VALIDATION_ERROR', 'Invalid document status.', 400); }
  }
  const item = await updateCompanyDocument(id, body ?? {}, session.user.id);
  if (!item) return jsonError('NOT_FOUND', 'Document not found.', 404);
  await zosAudit({ actor: { id: session.user.id, email: session.user.email, role: session.role }, action: 'company.document.update', resourceType: 'company_document', resourceId: String(id), summary: `Updated internal document #${id}`, ip: getClientIp(req.headers) });
  return jsonOk({ item });
}

export async function DELETE(req: NextRequest) {
  const session = await requireZosPermission(req, 'company.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);
  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  const id = Number(body?.id);
  if (!Number.isInteger(id) || id < 1) return jsonError('VALIDATION_ERROR', 'Document id is required.', 400);
  const removed = await deleteCompanyDocument(id);
  if (!removed) return jsonError('NOT_FOUND', 'Document not found.', 404);
  await zosAudit({ actor: { id: session.user.id, email: session.user.email, role: session.role }, action: 'company.document.delete', resourceType: 'company_document', resourceId: String(id), summary: `Deleted internal document #${id}`, ip: getClientIp(req.headers) });
  return jsonOk({ deleted: true, id });
}
