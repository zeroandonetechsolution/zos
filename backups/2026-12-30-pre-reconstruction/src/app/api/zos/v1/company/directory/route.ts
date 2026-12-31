import { NextRequest } from 'next/server';
import { jsonOk, requireZosPermission } from '@/lib/zos/auth';
import { listCompanyDirectory } from '@/lib/zos/company';
export const dynamic = 'force-dynamic';
export async function GET(req: NextRequest) {
  const session = await requireZosPermission(req, 'company.read');
  if (session instanceof Response) return session;
  const url = new URL(req.url);
  const data = await listCompanyDirectory({
    q: url.searchParams.get('q') ?? undefined,
    role: url.searchParams.get('role') ?? undefined,
    status: url.searchParams.get('status') ?? undefined,
    departmentId: url.searchParams.get('department_id') ? Number(url.searchParams.get('department_id')) : undefined,
    page: Number(url.searchParams.get('page') ?? '1'),
    limit: Number(url.searchParams.get('limit') ?? '100'),
  }).catch(() => ({ items: [], total: 0, page: 1, limit: 100 }));
  return jsonOk(data);
}
