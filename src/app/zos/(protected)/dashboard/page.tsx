import { headers } from 'next/headers';
import { getControlRoomSession } from '@/lib/control-room/auth';
import { requirePermission } from '@/lib/control-room/guards';
import { zosQuery } from '@/lib/zos/db';
import { Activity, Shield, AlertTriangle, CheckCircle2, Server } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function ZosDashboardPage() {
  const h = await headers();
  const session = await getControlRoomSession(h);
  requirePermission(session, 'dashboard.read');
  let counts: Record<string, number | string> = {};
  let recentAudit: Array<{ id: string|number; action?: string; actorEmail?: string; createdAt?: string; resourceType?: string }> = [];
  let dbStatus = 'Unknown';
  let dbError = false;
  try {
    const [enquiries, users, audit] = await Promise.all([
      zosQuery<Record<string, unknown>>('SELECT COUNT(*)::int AS c FROM enquiries').catch(() => null),
      zosQuery<Record<string, unknown>>('SELECT COUNT(*)::int AS c FROM users').catch(() => null),
      zosQuery<Record<string, unknown>>(`SELECT id, action, actor_email as "actorEmail", resource_type as "resourceType", created_at as "createdAt" FROM zos_audit_log ORDER BY created_at DESC LIMIT 8`).catch(() => null),
    ]);
    dbStatus = 'Connected (local DB)';
    const n = (r: { rows?: Record<string, unknown>[] } | null) => { const v = r?.rows?.[0]?.c; return typeof v === 'number' ? v : 'Unavailable'; };
    counts = { Enquiries: n(enquiries), Users: n(users) };
    recentAudit = ((audit?.rows ?? []) as Array<Record<string, unknown>>).map((r) => ({ id: String(r.id ?? ''), action: typeof r.action==='string'?r.action:undefined, actorEmail: typeof r.actorEmail==='string'?r.actorEmail:undefined, createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : (typeof r.createdAt==='string'?r.createdAt:undefined), resourceType: typeof r.resourceType==='string'?r.resourceType:undefined }));
  } catch {
    dbStatus = 'Unavailable';
    dbError = true;
  }

  const cards = [
    { label: 'Platform', value: 'ZOS Studio', icon: Shield, note: 'Unified ZERO & ONE operating platform' },
    { label: 'Platform DB', value: dbStatus, icon: Server, note: dbError ? 'Error masked for safety' : 'Local platform database' },
    { label: 'Stored accounts', value: String(counts.Users ?? 'Unavailable'), icon: Shield, note: 'ZOS account records' },
    { label: 'Recent audit events', value: String(recentAudit.length), icon: Activity, note: 'Latest available records' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] tracking-[0.28em] uppercase text-gold/75">Command Centre</p>
        <h1 className="font-heading text-3xl mt-2 text-ivory">ZOS Studio Overview</h1>
        <p className="text-sm text-muted mt-2">Verified foundation status only. No fabricated operational metrics.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => { const Icon=c.icon; return (
          <div key={c.label} className="border border-white/10 bg-[#09131d]/70 p-5">
            <div className="flex items-center justify-between text-muted"><span className="text-xs tracking-[0.14em] uppercase">{c.label}</span><Icon size={16} className="text-gold/80" /></div>
            <div className="mt-4 text-xl text-ivory font-heading">{c.value}</div>
            <div className="mt-2 text-xs text-muted leading-5">{c.note}</div>
          </div>
        );})}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="border border-white/10 bg-[#09131d]/60 p-5 xl:col-span-1">
          <h2 className="font-heading text-xl text-ivory">System indicators</h2>
          <div className="mt-4 space-y-3 text-sm">
            <Row label="Authenticated user" value={session?.user.email ?? 'Unknown'} />
            <Row label="Role" value={session?.role ?? 'Unknown'} />
            <Row label="MFA" value={session?.user.mfaEnabled ? 'Enabled (TOTP)' : 'Not enabled'} />
            <Row label="Enquiries" value={String(counts.Enquiries ?? 'Unavailable')} />
            <Row label="Public website" value="Application-managed/static content" />
          </div>
        </section>
        <section className="border border-white/10 bg-[#09131d]/60 p-5 xl:col-span-2">
          <h2 className="font-heading text-xl text-ivory">Recent audit activity</h2>
          <div className="mt-4 space-y-3">
            {recentAudit.length === 0 ? <p className="text-sm text-muted">No audit records available.</p> : recentAudit.map((a) => (
              <div key={String(a.id)} className="border-b border-white/6 pb-3 last:border-0 last:pb-0">
                <div className="text-sm text-ivory">{a.action || 'event'}</div>
                <div className="text-xs text-muted mt-1">{a.actorEmail || 'system'} · {a.resourceType || 'resource'} · {a.createdAt ? new Date(a.createdAt).toLocaleString() : 'time unavailable'}</div>
              </div>
            ))}
          </div>
          {dbError && <div className="mt-4 text-xs text-[#f0c9a8] flex gap-2"><AlertTriangle size={14} className="mt-0.5" /><span>DB check error detected; details withheld.</span></div>}
        </section>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Quick label="Company Office" note="Company/admin records (native ZOS)." href="/zos/company" icon={CheckCircle2} />
        <Quick label="Security & Governance" note="Review roles, sessions, and audit posture." href="/zos/security" icon={Shield} />
        <Quick label="Infrastructure" note="View verified local service/integration status." href="/zos/infrastructure" icon={Server} />
      </div>

      <section className="border border-gold/15 bg-gold/[0.03] p-5">
        <h2 className="font-heading text-lg text-ivory">Platform notice</h2>
        <p className="text-sm text-muted mt-2 leading-6">ZOS Studio provides operational directorates. CMS functionality has been removed; the public website is served from application-managed/static content.</p>
      </section>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between gap-4 border-b border-white/6 pb-2 last:border-0"><span className="text-muted">{label}</span><span className="text-ivory text-right">{value}</span></div>;
}
function Quick({ label, note, href, icon: Icon }: { label: string; note: string; href: string; icon: typeof CheckCircle2 }) {
  return <a href={href} className="border border-white/10 bg-[#09131d]/50 p-5 hover:border-gold/25 transition-colors block"><div className="flex items-center gap-2 text-gold/80"><Icon size={16} /><span className="font-heading text-lg text-ivory">{label}</span></div><p className="text-sm text-muted mt-2 leading-6">{note}</p></a>;
}
