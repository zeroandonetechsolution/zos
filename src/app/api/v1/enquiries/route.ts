import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getPayloadClient } from '@/lib/payload';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';
import { sanitizePlainText } from '@/lib/security/sanitize';
import { recordAuditLog } from '@/lib/security/audit';
import { metrics } from '@/lib/metrics';

const enquirySchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email().max(254),
  organization: z.string().max(140).optional(),
  enquiryType: z.enum([
    'general',
    'product',
    'research',
    'partnership',
    'careers',
    'media',
  ]),
  subject: z.string().min(4).max(180),
  message: z.string().min(20).max(5000),
});

export async function POST(request: NextRequest): Promise<NextResponse> {
  const ip = getClientIp(request.headers);

  // Rate limit: 5 enquiries per hour per IP
  const rl = checkRateLimit(`enquiry:${ip}`, 5, 60 * 60 * 1000);
  if (!rl.allowed) {
    metrics.authCounter.inc({ event: 'enquiry_submission', outcome: 'rate_limited' });
    return NextResponse.json(
      {
        error: 'Too many enquiries submitted from your location. Please try again later.',
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(rl.retryAfterSeconds),
          'X-RateLimit-Remaining': '0',
        },
      },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed.', details: parsed.error.flatten().fieldErrors },
      { status: 422 },
    );
  }

  const { fullName, email, organization, enquiryType, subject, message } = parsed.data;

  try {
    const payload = await getPayloadClient();

    await payload.create({
      collection: 'enquiries',
      overrideAccess: true,
      data: {
        fullName: sanitizePlainText(fullName, 120),
        email: email.toLowerCase().trim(),
        organization: organization ? sanitizePlainText(organization, 140) : undefined,
        enquiryType,
        subject: sanitizePlainText(subject, 180),
        message: sanitizePlainText(message, 5000),
        status: 'new',
        sourceIp: ip.slice(0, 64),
      },
    });

    await recordAuditLog({
      payload,
      action: 'enquiry.create',
      actorEmail: email,
      actorRole: 'public',
      resourceType: 'enquiries',
      summary: `Public enquiry submitted (${enquiryType}): ${subject.slice(0, 80)}`,
      ipAddress: ip,
      userAgent: request.headers.get('user-agent'),
    });

    metrics.httpCounter.inc({ route: '/api/v1/enquiries', method: 'POST', status: '201' });

    return NextResponse.json(
      { message: 'Enquiry received. Our institutional desk will respond within our communication cycle.' },
      { status: 201 },
    );
  } catch (err) {
    console.error('[ENQUIRY_API_ERROR]', err);
    metrics.httpCounter.inc({ route: '/api/v1/enquiries', method: 'POST', status: '500' });
    return NextResponse.json(
      { error: 'An internal error occurred. Please try again.' },
      { status: 500 },
    );
  }
}

export function GET(): NextResponse {
  return NextResponse.json({ error: 'Method not allowed.' }, { status: 405 });
}
