import { headers } from 'next/headers';
import { getControlRoomSession } from '@/lib/control-room/auth';
import { requirePermission } from '@/lib/control-room/guards';
import { zosQuery } from '@/lib/zos/db';
import { listCompanyAnnouncements, listCompanyDocuments, publishDueAnnouncements } from '@/lib/zos/company';
import { CompanyConsole } from '@/components/control-room/CompanyConsole';

export const dynamic = 'force-dynamic';

function iso(value: unknown): string | null {
  if (value == null) return null;
  const d = new Date(String(value));
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export default async function ZosCompanyPage() {
  const session = await getControlRoomSession(await headers());
  requirePermission(session, 'company.read');

  await publishDueAnnouncements().catch(() => {});

  const settings = (await zosQuery<Record<string, unknown>>(
    `SELECT company_name, legal_name, slogan, contact_email, press_email, careers_email, headquarters_label FROM site_settings WHERE key='default' LIMIT 1`,
  ).catch(() => ({ rows: [] as Array<Record<string, unknown>> }))).rows[0] ?? {};
  const userCount = Number((await zosQuery<{ c: number }>(`SELECT COUNT(*)::int AS c FROM users`).catch(() => null))?.rows[0]?.c ?? 0);

  const [documents, announcements] = await Promise.all([
    listCompanyDocuments().catch(() => []),
    listCompanyAnnouncements().catch(() => []),
  ]);

  return (
    <CompanyConsole
      profile={{
        company_name: String(settings.company_name ?? 'ZERO & ONE'),
        legal_name: String(settings.legal_name ?? ''),
        slogan: String(settings.slogan ?? ''),
        contact_email: String(settings.contact_email ?? ''),
        press_email: String(settings.press_email ?? ''),
        careers_email: String(settings.careers_email ?? ''),
        headquarters_label: String(settings.headquarters_label ?? ''),
      }}
      documents={documents.map((d) => ({
        id: Number(d.id),
        title: String(d.title ?? ''),
        category: d.category == null ? null : String(d.category),
        classification: String(d.classification ?? 'internal'),
        owner_department: d.owner_department == null ? null : String(d.owner_department),
        summary: d.summary == null ? null : String(d.summary),
        body_markdown: d.body_markdown == null ? null : String(d.body_markdown),
        status: String(d.status ?? 'draft'),
        effective_date: d.effective_date == null ? null : String(d.effective_date).slice(0, 10),
        updated_at: iso(d.updated_at),
        created_by_name: d.created_by_name == null ? null : String(d.created_by_name),
      }))}
      announcements={announcements.map((a) => ({
        id: Number(a.id),
        title: String(a.title ?? ''),
        body_markdown: a.body_markdown == null ? null : String(a.body_markdown),
        audience: String(a.audience ?? 'all'),
        status: String(a.status ?? 'draft'),
        publish_at: iso(a.publish_at),
        updated_at: iso(a.updated_at),
        created_by_name: a.created_by_name == null ? null : String(a.created_by_name),
      }))}
      canManage={session?.permissions.includes('company.manage') ?? false}
      userCount={userCount}
    />
  );
}
