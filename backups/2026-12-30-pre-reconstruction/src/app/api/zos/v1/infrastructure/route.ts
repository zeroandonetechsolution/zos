import { NextRequest } from 'next/server';
import { jsonOk, requireZosPermission } from '@/lib/zos/auth';
import { collectInfrastructureStatus } from '@/lib/zos/infrastructure';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await requireZosPermission(req, 'infrastructure.read');
  if (session instanceof Response) return session;
  const snapshot = await collectInfrastructureStatus();
  return jsonOk(snapshot);
}
