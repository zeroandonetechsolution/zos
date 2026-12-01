import { NextRequest, NextResponse } from 'next/server';
import { metrics } from '@/lib/metrics';

export async function GET(request: NextRequest): Promise<NextResponse> {
  const authToken = process.env.METRICS_AUTH_TOKEN;
  if (authToken) {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || authHeader !== `Bearer ${authToken}`) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
  }

  const output = await metrics.registry.metrics();
  return new NextResponse(output, {
    status: 200,
    headers: { 'Content-Type': metrics.registry.contentType },
  });
}
