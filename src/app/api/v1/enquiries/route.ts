import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { zosQuery } from '@/lib/zos/db';
import { zosAudit } from '@/lib/zos/auth';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';
import { sanitizePlainText } from '@/lib/security/sanitize';
import { metrics } from '@/lib/metrics';

const enquirySchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email().max(254),
  organization: z.string().max(140).optional(),
  enquiryType: z.enum([
    'general',
    'product',
    'research',
    'business',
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
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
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
    const cleanSubject = sanitizePlainText(subject, 180);
    const inserted = await zosQuery<{ id: number }>(
      `INSERT INTO enquiries (full_name, email, organization, enquiry_type, subject, message, status, source_ip, updated_at, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,'new',$7,now(),now()) RETURNING id`,
      [
        sanitizePlainText(fullName, 120),
        email.toLowerCase().trim(),
        organization ? sanitizePlainText(organization, 140) : null,
        enquiryType,
        cleanSubject,
        sanitizePlainText(message, 5000),
        ip.slice(0, 64),
      ],
    );

    await zosAudit({
      action: 'enquiry.create',
      resourceType: 'enquiry',
      resourceId: String(inserted.rows[0]?.id ?? ''),
      summary: `Public enquiry submitted (${enquiryType}): ${cleanSubject.slice(0, 80)}`,
      ip,
      metadata: {
        email,
        actorRole: 'public',
        userAgent: request.headers.get('user-agent')?.slice(0, 250),
      },
    });

    metrics.httpCounter.inc({ route: '/api/v1/enquiries', method: 'POST', status: '201' });

    return NextResponse.json(
      { message: 'Enquiry received. Our institutional desk will respond within our communication cycle.' },
      { status: 201 },
    );
  } catch (err) {
    console.error('[ENQUIRY_API_ERROR]', err instanceof Error ? err.message : 'unknown');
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
