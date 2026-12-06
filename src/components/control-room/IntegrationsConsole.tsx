'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { RefreshCw, Loader2, CheckCircle2, AlertTriangle, XCircle, Clock, Plug } from 'lucide-react';
import { zosMutate } from '@/lib/zos/client-fetch';
import type { IntegrationCheck } from '@/lib/zos/integrations';

const STYLES: Record<string, { color: string; icon: typeof CheckCircle2; label: string }> = {
  healthy: { color: 'text-emerald-300', icon: CheckCircle2, label: 'Connected' },
  degraded: { color: 'text-amber-300', icon: AlertTriangle, label: 'Degraded' },
  unavailable: { color: 'text-red-300', icon: XCircle, label: 'Unavailable' },
  not_configured: { color: 'text-muted', icon: Clock, label: 'Not configured' },
};

export function IntegrationsConsole({ initial, checkedAt, canManage }: { initial: IntegrationCheck[]; checkedAt: string; canManage: boolean }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [checked, setChecked] = useState(checkedAt);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function runTests() {
    setBusy(true); setMessage(''); setError('');
    try {
      const res = await zosMutate('/api/zos/v1/integrations', { method: 'POST' });
      const json = await res.json().catch(() => null);
      if (!res.ok) { setError(json?.error?.message || 'Connection tests failed.'); return; }
      setItems(json.data.items);
      setChecked(json.data.checkedAt);
      setMessage('Connection tests completed.');
      router.refresh();
    } catch { setError('Network error while running tests.'); } finally { setBusy(false); }
  }

  const healthy = items.filter((i) => i.status === 'healthy').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] tracking-[0.28em] uppercase text-gold/75">ZOS Studio Directorate</p>
          <h1 className="font-heading text-3xl mt-2 text-ivory">Integrations</h1>
          <p className="text-sm text-muted mt-2">Live connection registry for the services ZOS actually uses. No simulated endpoints.</p>
        </div>
        {canManage && (
          <button disabled={busy} onClick={runTests} className="inline-flex items-center gap-2 border border-gold/40 bg-gold/10 px-4 py-2 text-sm text-gold disabled:opacity-50">
            {busy ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />} Run connection tests
          </button>
        )}
      </div>

      {message && <p className="text-sm text-emerald-300 border border-emerald-500/30 bg-emerald-500/5 px-4 py-3">{message}</p>}
      {error && <p className="text-sm text-red-300 border border-red-500/30 bg-red-500/5 px-4 py-3">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Integrations" value={String(items.length)} />
        <Stat label="Healthy" value={`${healthy}/${items.length}`} />
        <Stat label="Last checked" value={new Date(checked).toLocaleTimeString()} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((item) => {
          const style = STYLES[item.status] ?? STYLES.not_configured;
          const Icon = style.icon;
          return (
            <div key={item.key} className="border border-white/10 bg-[#09131d]/60 p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 text-gold/80"><Plug size={16} /><span className="font-heading text-lg text-ivory">{item.name}</span></div>
                <span className={`inline-flex items-center gap-1 text-xs ${style.color}`}><Icon size={13} /> {style.label}</span>
              </div>
              <div className="mt-2 text-[11px] uppercase tracking-[0.14em] text-muted">{item.category}</div>
              <p className="mt-2 text-sm text-muted leading-6">{item.detail}</p>
              <div className="mt-3 text-xs text-muted">{item.latencyMs != null ? `${item.latencyMs}ms · ` : ''}{item.configured ? 'configured' : 'not configured'}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return <div className="border border-white/10 bg-[#09131d]/70 p-5"><div className="text-xs tracking-[0.14em] uppercase text-muted">{label}</div><div className="mt-3 text-2xl text-ivory font-heading">{value}</div></div>;
}
