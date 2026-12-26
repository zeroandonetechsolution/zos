import { headers } from 'next/headers';
import { getControlRoomSession } from '@/lib/control-room/auth';
import { requirePermission } from '@/lib/control-room/guards';
import { zosQuery } from '@/lib/zos/db';
import { listCompanyAnnouncements, listCompanyDocuments, publishDueAnnouncements, listDepartments, listAssignments, listCompanyDirectory } from '@/lib/zos/company';
import { CompanyOrgConsole } from '@/components/control-room/CompanyOrgConsole';
import { CompanyConsole } from '@/components/control-room/CompanyConsole';
import siteContent from '@/content/site-content.json';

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

  const settings = ((siteContent as Record<string, unknown>).settings as Record<string, unknown> | undefined) ?? {};
  const userCount = Number((await zosQuery<{ c: number }>(`SELECT COUNT(*)::int AS c FROM users`).catch(() => null))?.rows[0]?.c ?? 0);

  const [documents, announcements, departmentsRes, assignmentsRes, directoryRes] = await Promise.all([
    listCompanyDocuments().catch(() => []),
    listCompanyAnnouncements().catch(() => []),
    listDepartments({ page: 1, limit: 200 }).catch(() => ({ items: [], total: 0, page: 1, limit: 200 })),
    listAssignments({ page: 1, limit: 200 }).catch(() => ({ items: [], total: 0, page: 1, limit: 200 })),
    listCompanyDirectory({ page: 1, limit: 200 }).catch(() => ({ items: [], total: 0, page: 1, limit: 200 })),
  ]);
  const departments = departmentsRes.items;
  const assignments = assignmentsRes.items;
  const directory = directoryRes.items;

  const canManage = session?.permissions.includes('company.manage') ?? false;
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] tracking-[0.28em] uppercase text-gold/75">Company Office</p>
        <h1 className="font-heading text-3xl mt-2 text-ivory">Organization & Administration</h1>
        <p className="text-sm text-muted mt-2">Manage departments, assignments, internal documents, announcements, and the company directory using real ZOS records.</p>
      </div>

      <CompanyOrgConsole
        departments={departments.map((d) => ({
          id: Number(d.id), name: String(d.name ?? ''), code: d.code == null ? null : String(d.code),
          description: d.description == null ? null : String(d.description),
          parent_id: d.parent_id == null ? null : Number(d.parent_id),
          parent_name: d.parent_name == null ? null : String(d.parent_name),
          lead_user_id: d.lead_user_id == null ? null : Number(d.lead_user_id),
          lead_name: d.lead_name == null ? null : String(d.lead_name),
          status: String(d.status ?? 'active'),
        }))}
        assignments={assignments.map((a) => ({
          id: Number(a.id), user_id: Number(a.user_id), user_name: String(a.user_name ?? ''), user_email: String(a.user_email ?? ''),
          user_role: String(a.user_role ?? ''), department_id: a.department_id == null ? null : Number(a.department_id),
          department_name: a.department_name == null ? null : String(a.department_name),
          title: a.title == null ? null : String(a.title), role_scope: a.role_scope == null ? null : String(a.role_scope),
          is_primary: Boolean(a.is_primary), status: String(a.status ?? 'active'), notes: a.notes == null ? null : String(a.notes),
        }))}
        directory={directory.map((u) => ({
          id: Number(u.id), full_name: String(u.full_name ?? ''), email: String(u.email ?? ''), role: String(u.role ?? ''),
          account_status: String(u.account_status ?? ''), profile_department: u.profile_department == null ? null : String(u.profile_department),
          assigned_department: u.assigned_department == null ? null : String(u.assigned_department),
          assignment_title: u.assignment_title == null ? null : String(u.assignment_title),
          is_primary: Boolean(u.is_primary), mfa_enabled: Boolean(u.mfa_enabled),
        }))}
        canManage={canManage}
        totals={{ departments: departmentsRes.total, assignments: assignmentsRes.total, directory: directoryRes.total }}
      />

      <CompanyConsole
        profile={{
          company_name: String(settings.company_name ?? 'Zero & One Tech Solution Pvt., Ltd.'),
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
        canManage={canManage}
        userCount={userCount}
      />
    </div>
  );
}
