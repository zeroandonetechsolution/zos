import { NextRequest } from 'next/server';
import { jsonError, jsonOk } from '@/lib/zos/auth';
import {
  clearStoreSessionCookie,
  getStoreSessionTokenFromRequest,
  isSameOriginStoreRequest,
  revokeStoreSession,
} from '@/lib/store/auth';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!isSameOriginStoreRequest(req)) {
    return jsonError('ORIGIN_NOT_ALLOWED', 'Request origin is not allowed.', 403);
  }
  const token = getStoreSessionTokenFromRequest(req);
  await revokeStoreSession(token);
  const response = jsonOk({ loggedOut: true });
  clearStoreSessionCookie(response);
  return response;
}
