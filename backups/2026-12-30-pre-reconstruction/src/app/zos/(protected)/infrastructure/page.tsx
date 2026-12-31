import { headers } from 'next/headers';
import { getControlRoomSession } from '@/lib/control-room/auth';
import { requirePermission } from '@/lib/control-room/guards';
import { collectInfrastructureStatus } from '@/lib/zos/infrastructure';
import { zosQuery } from '@/lib/zos/db';
import { Server, Database, HardDrive, Cpu, CheckCircle2, AlertTriangle, XCircle, Clock } from 'lucide-react';

export const dynamic = 'force-dynamic';

const STATUS_STYLES: Record<string, { color: string; icon: typeof CheckCircle2; label: string }> = {
  healthy: { color: 'text-emerald-300', icon: CheckCircle2, label: 'Healthy' },
  degraded: { color: 'text-amber-300', icon: AlertTriangle, label: 'Degraded' },
  unavailable: { color: 'text-red-300', icon: XCircle, label: 'Unavailable' },
  not_configured: { color: 'text-muted', icon: Clock, label: 'Not configured' },
};

function fmtDuration(seconds: number): string {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m ${seconds % 60}s`;
}

export default async function ZosInfrastructurePage() {
  const session = await getControlRoomSession(await headers());
  requirePermission(session, 'infrastructure.read');

  const snapshot = await collectInfrastructureStatus().catch(() => null);
  const recent = (await zosQuery<Record<string, unknown>>(
    `SELECT action, summary, created_at FROM zos_audit_log WHERE resource_type IN ('infrastructure','integration','zos_session') ORDER BY created_at DESC LIMIT 10`,
  ).catch(() => ({ rows: [] as Array<Record<string, unknown>> }))).rows;

  if (!snapshot) {
    return (
      <div className="space-y-6">
        <h1 className="font-heading text-3xl text-ivory">Infrastructure</h1>
        <p className="text-sm text-red-300 border border-red-500/30 bg-red-500/5 px-4 py-3">Infrastructure status could not be collected.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] tracking-[0.28em] uppercase text-gold/75">ZOS Studio Directorate</p>
        <h1 className="font-heading text-3xl mt-2 text-ivory">Infrastructure &amp; Operations</h1>
        <p className="text-sm text-muted mt-2">Live, measured service status from the ZOS database and object storage. No simulated metrics.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card icon={Database} label="PostgreSQL" value={snapshot.database.version ?? 'Unavailable'} note={snapshot.database.sizePretty ? `${snapshot.database.sizePretty} · ${snapshot.database.tableCount ?? '?'} tables` : 'Database metadata unavailable'} />
        <Card icon={HardDrive} label="Object storage" value={snapshot.storage.driver === 's3' ? (snapshot.storage.bucket ?? 's3') : 'local'} note={snapshot.storage.endpointHost ?? 'No external endpoint configured'} />
        <Card icon={Cpu} label="Runtime" value={`Node ${snapshot.runtime.node}`} note={`${snapshot.runtime.platform} · ${snapshot.runtime.environment}`} />
        <Card icon={Server} label="Process" value={`${snapshot.runtime.memoryMb} MB`} note={`Uptime ${fmtDuration(snapshot.runtime.uptimeSeconds)} · ${snapshot.runtime.hostname}`} />
      </div>

      <section className="border border-white/10 bg-[#09131d]/60 p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-xl text-ivory">Service checks</h2>
          <span className="text-xs text-muted">Checked {new Date(snapshot.checkedAt).toLocaleString()}</span>
        </div>
        <div className="mt-4 space-y-3">
          {snapshot.checks.map((check) => {
            const style = STATUS_STYLES[check.status] ?? STATUS_STYLES.not_configured;
            const Icon = style.icon;
            return (
              <div key={check.name} className="flex flex-wrap items-start justify-between gap-3 border border-white/10 p-4">
                <div className="flex items-start gap-3">
                  <Icon size={18} className={`${style.color} mt-0.5`} />
                  <div>
                    <div className="text-sm text-ivory">{check.name}</div>
                    <div className="text-xs text-muted mt-1 max-w-2xl">{check.detail}</div>
                  </div>
                </div>
                <div className={`text-xs ${style.color}`}>{style.label}{check.latencyMs != null ? ` · ${check.latencyMs}ms` : ''}</div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="border border-white/10 bg-[#09131d]/60 p-5">
          <h2 className="font-heading text-xl text-ivory">Database</h2>
          <div className="mt-4 space-y-2 text-sm">
            <Row label="Version" value={snapshot.database.version ?? '—'} />
            <Row label="Size" value={snapshot.database.sizePretty ?? '—'} />
            <Row label="Public tables" value={snapshot.database.tableCount != null ? String(snapshot.database.tableCount) : '—'} />
            <Row label="Open connections" value={snapshot.database.activeConnections != null ? String(snapshot.database.activeConnections) : '—'} />
          </div>
        </section>
        <section className="border border-white/10 bg-[#09131d]/60 p-5">
          <h2 className="font-heading text-xl text-ivory">Recent operational audit</h2>
          <div className="mt-4 space-y-2">
            {recent.length === 0 ? <p className="text-sm text-muted">No operational events recorded.</p> : recent.map((r, i) => (
              <div key={i} className="border-b border-white/6 pb-2 last:border-0">
                <div className="text-sm text-ivory">{String(r.action ?? '')}</div>
                <div className="text-xs text-muted mt-1">{String(r.summary ?? '')} · {r.created_at ? new Date(String(r.created_at)).toLocaleString() : '—'}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function Card({ icon: Icon, label, value, note }: { icon: React.ComponentType<{ size?: number; className?: string }>; label: string; value: string; note: string }) {
  return <div className="border border-white/10 bg-[#09131d]/70 p-5"><div className="flex items-center justify-between text-muted"><span className="text-xs tracking-[0.14em] uppercase">{label}</span><Icon size={16} className="text-gold/80" /></div><div className="mt-4 text-lg text-ivory font-heading break-words">{value}</div><div className="mt-2 text-xs text-muted leading-5">{note}</div></div>;
}
function Row({ label, value }: { label: string; value: string }) { return <div className="flex items-center justify-between gap-4 border-b border-white/6 pb-2 last:border-0"><span className="text-muted">{label}</span><span className="text-ivory text-right">{value}</span></div>; }
