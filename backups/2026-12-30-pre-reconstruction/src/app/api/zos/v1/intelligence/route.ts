import { NextRequest } from 'next/server';
import { jsonOk, requireZosPermission } from '@/lib/zos/auth';
import { collectIntelligence } from '@/lib/zos/intelligence';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await requireZosPermission(req, 'dashboard.read');
  if (session instanceof Response) return session;
  const data = await collectIntelligence();
  return jsonOk(data);
}
