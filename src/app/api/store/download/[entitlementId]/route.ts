import { NextRequest, NextResponse } from 'next/server';
import {
  getStoreSessionFromRequest,
  getStoreSessionTokenFromRequest,
} from '@/lib/store/auth';
import { getStoreEntitlementForDownload } from '@/lib/store/listings';
import {
  contentDispositionFor,
  openProtectedDownload,
  StoreDownloadError,
} from '@/lib/store/download';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  ctx: { params: Promise<{ entitlementId: string }> },
) {
  const session = await getStoreSessionFromRequest(req);
  if (!session) {
    const loginUrl = new URL('/store/login', req.url);
    loginUrl.searchParams.set('next', '/store/library');
    return NextResponse.redirect(loginUrl);
  }
  if (!getStoreSessionTokenFromRequest(req)) {
    const loginUrl = new URL('/store/login', req.url);
    return NextResponse.redirect(loginUrl);
  }

  const { entitlementId } = await ctx.params;
  const entitlement = await getStoreEntitlementForDownload(
    entitlementId,
    session.customer.id,
  );
  if (!entitlement) {
    return NextResponse.json(
      { data: null, error: { code: 'NOT_FOUND', message: 'Download not found.' } },
      { status: 404 },
    );
  }

  try {
    const resource = await openProtectedDownload(entitlement);
    const headers = new Headers({
      'Content-Type': resource.contentType,
      'Content-Disposition': contentDispositionFor(resource.filename),
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    if (resource.contentLength != null && Number.isFinite(resource.contentLength)) {
      headers.set('Content-Length', String(resource.contentLength));
    }
    return new NextResponse(resource.stream, { status: 200, headers });
  } catch (err) {
    if (err instanceof StoreDownloadError) {
      return NextResponse.json(
        { data: null, error: { code: err.code, message: err.message } },
        { status: err.status },
      );
    }
    console.error('[STORE_DOWNLOAD_ERROR]', err instanceof Error ? err.message : 'unknown');
    return NextResponse.json(
      {
        data: null,
        error: { code: 'DOWNLOAD_UNAVAILABLE', message: 'Unable to prepare the download.' },
      },
      { status: 500 },
    );
  }
}
