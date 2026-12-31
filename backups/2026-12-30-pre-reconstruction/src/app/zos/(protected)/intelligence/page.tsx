import { headers } from 'next/headers';
import { getControlRoomSession } from '@/lib/control-room/auth';
import { requirePermission } from '@/lib/control-room/guards';
import { collectIntelligence } from '@/lib/zos/intelligence';
import { BarChart3, Download, FileText, Users, ShieldCheck, Mail } from 'lucide-react';

export const dynamic = 'force-dynamic';

function pct(value: number, total: number): number {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

export default async function ZosIntelligencePage() {
  const session = await getControlRoomSession(await headers());
  requirePermission(session, 'dashboard.read');
  const data = await collectIntelligence().catch(() => null);
  const canAudit = session?.permissions.includes('audit.read') ?? false;

  if (!data) {
    return (
      <div className="space-y-6">
        <h1 className="font-heading text-3xl text-ivory">Intelligence</h1>
        <p className="text-sm text-red-300 border border-red-500/30 bg-red-500/5 px-4 py-3">Reporting data could not be collected.</p>
      </div>
    );
  }

  const totalContent = data.content.reduce((sum, c) => sum + c.total, 0);
  const totalPublished = data.content.reduce((sum, c) => sum + c.published, 0);
  const maxAudit = Math.max(1, ...data.audit.last14Days.map((d) => d.count));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] tracking-[0.28em] uppercase text-gold/75">ZOS Studio Directorate</p>
          <h1 className="font-heading text-3xl mt-2 text-ivory">Intelligence &amp; Reporting</h1>
          <p className="text-sm text-muted mt-2">Operational reporting computed directly from the ZOS data layer. Generated {new Date(data.generatedAt).toLocaleString()}.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <ExportLink report="content" label="Content CSV" />
          <ExportLink report="enquiries" label="Enquiries CSV" />
          {canAudit && <ExportLink report="audit" label="Audit CSV" />}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={FileText} label="Content records" value={String(totalContent)} note={`${totalPublished} published · ${pct(totalPublished, totalContent)}%`} />
        <Stat icon={Mail} label="Enquiries" value={String(data.enquiries.total)} note={data.enquiries.byStatus.map((s) => `${s.status} ${s.count}`).join(' · ') || 'No enquiries'} />
        <Stat icon={ShieldCheck} label="Audit events" value={String(data.audit.total)} note={`${data.audit.last14Days.reduce((s, d) => s + d.count, 0)} in last 14 days`} />
        <Stat icon={Users} label="Users" value={String(data.users.total)} note={`${data.users.active} active · ${data.users.mfaEnabled} MFA flagged`} />
      </div>

      <section className="border border-white/10 bg-[#09131d]/60 p-5 overflow-x-auto">
        <h2 className="font-heading text-xl text-ivory mb-3 flex items-center gap-2"><BarChart3 size={16} className="text-gold/80" /> Content inventory</h2>
        <table className="w-full text-sm">
          <thead><tr className="text-left text-muted border-b border-white/10"><th className="p-2">Collection</th><th className="p-2">Total</th><th className="p-2">Published</th><th className="p-2">Draft</th><th className="p-2">Review</th><th className="p-2">Approved</th><th className="p-2">Last updated</th></tr></thead>
          <tbody>
            {data.content.map((c) => (
              <tr key={c.collection} className="border-b border-white/5">
                <td className="p-2 text-ivory capitalize">{c.collection}</td>
                <td className="p-2 text-muted">{c.total}</td>
                <td className="p-2 text-emerald-300">{c.published}</td>
                <td className="p-2 text-muted">{c.draft}</td>
                <td className="p-2 text-amber-300">{c.review}</td>
                <td className="p-2 text-sky-300">{c.approved}</td>
                <td className="p-2 text-muted text-xs">{c.lastUpdated ? new Date(c.lastUpdated).toLocaleString() : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="border border-white/10 bg-[#09131d]/60 p-5">
          <h2 className="font-heading text-lg text-ivory">Audit activity (14 days)</h2>
          <div className="mt-4 flex h-40 items-end gap-1">
            {data.audit.last14Days.length === 0 ? <p className="text-sm text-muted">No audit events.</p> : data.audit.last14Days.map((d) => (
              <div key={d.day} className="group relative flex-1" title={`${d.day}: ${d.count}`}>
                <div className="w-full bg-gold/40 hover:bg-gold/70 transition-colors" style={{ height: `${Math.max(4, (d.count / maxAudit) * 100)}%` }} />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[10px] text-muted"><span>{data.audit.last14Days[0]?.day ?? ''}</span><span>{data.audit.last14Days[data.audit.last14Days.length - 1]?.day ?? ''}</span></div>
        </section>

        <section className="border border-white/10 bg-[#09131d]/60 p-5">
          <h2 className="font-heading text-lg text-ivory">Top audit actions</h2>
          <div className="mt-4 space-y-2">
            {data.audit.topActions.length === 0 ? <p className="text-sm text-muted">No audit actions.</p> : data.audit.topActions.map((a) => (
              <div key={a.action} className="flex items-center justify-between gap-2 border-b border-white/6 pb-1 text-sm last:border-0">
                <span className="text-ivory font-mono text-xs break-all">{a.action}</span><span className="text-muted">{a.count}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="border border-white/10 bg-[#09131d]/60 p-5">
          <h2 className="font-heading text-lg text-ivory">Users by role</h2>
          <div className="mt-4 space-y-2">
            {data.users.byRole.map((u) => (
              <div key={u.role} className="flex items-center justify-between gap-2 border-b border-white/6 pb-1 text-sm last:border-0">
                <span className="text-ivory">{u.role}</span><span className="text-muted">{u.count}</span>
              </div>
            ))}
            {data.users.byRole.length === 0 && <p className="text-sm text-muted">No users.</p>}
          </div>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="border border-white/10 bg-[#09131d]/60 p-5">
          <h2 className="font-heading text-lg text-ivory">Enquiries by type</h2>
          <div className="mt-4 space-y-2">
            {data.enquiries.byType.length === 0 ? <p className="text-sm text-muted">No enquiries.</p> : data.enquiries.byType.map((e) => (
              <div key={e.type}>
                <div className="flex items-center justify-between text-sm"><span className="text-ivory capitalize">{e.type}</span><span className="text-muted">{e.count}</span></div>
                <div className="mt-1 h-1.5 w-full bg-white/5"><div className="h-1.5 bg-gold/50" style={{ width: `${pct(e.count, data.enquiries.total)}%` }} /></div>
              </div>
            ))}
          </div>
        </section>
        <section className="border border-white/10 bg-[#09131d]/60 p-5">
          <h2 className="font-heading text-lg text-ivory">Enquiries by status</h2>
          <div className="mt-4 space-y-2">
            {data.enquiries.byStatus.length === 0 ? <p className="text-sm text-muted">No enquiries.</p> : data.enquiries.byStatus.map((e) => (
              <div key={e.status}>
                <div className="flex items-center justify-between text-sm"><span className="text-ivory capitalize">{e.status.replace('_', ' ')}</span><span className="text-muted">{e.count}</span></div>
                <div className="mt-1 h-1.5 w-full bg-white/5"><div className="h-1.5 bg-sky-400/50" style={{ width: `${pct(e.count, data.enquiries.total)}%` }} /></div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value, note }: { icon: React.ComponentType<{ size?: number; className?: string }>; label: string; value: string; note: string }) {
  return <div className="border border-white/10 bg-[#09131d]/70 p-5"><div className="flex items-center justify-between text-muted"><span className="text-xs tracking-[0.14em] uppercase">{label}</span><Icon size={16} className="text-gold/80" /></div><div className="mt-3 text-2xl text-ivory font-heading">{value}</div><div className="mt-2 text-xs text-muted leading-5">{note}</div></div>;
}

function ExportLink({ report, label }: { report: string; label: string }) {
  return <a href={`/api/zos/v1/intelligence/export?report=${report}`} className="inline-flex items-center gap-2 border border-white/15 px-3 py-2 text-xs text-ivory hover:border-gold/40"><Download size={13} /> {label}</a>;
}
