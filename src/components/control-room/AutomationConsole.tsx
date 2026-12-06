'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Play, Plus, Trash2, Loader2, Save, Power, RefreshCw, Clock } from 'lucide-react';
import { zosMutate } from '@/lib/zos/client-fetch';

interface Automation {
  id: number;
  name: string;
  task: string;
  interval_minutes: number;
  enabled: boolean;
  last_run_at: string | null;
  last_status: string | null;
  last_output: string | null;
}
interface RunRow {
  id: string | number;
  task: string;
  status: string;
  output: string | null;
  started_at: string | null;
  finished_at: string | null;
  name: string | null;
}
type Tasks = Record<string, { label: string; description: string }>;

function fmt(value: string | null): string {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString();
}

export function AutomationConsole({ initial, runs: initialRuns, tasks, canManage }: { initial: Automation[]; runs: RunRow[]; tasks: Tasks; canManage: boolean }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [runs] = useState(initialRuns);
  const [draft, setDraft] = useState({ name: '', task: Object.keys(tasks)[0] ?? 'publish_scheduled_content', interval_minutes: 60 });
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function send(url: string, method: string, body?: unknown) {
    const res = await zosMutate(url, { method, body: body === undefined ? undefined : JSON.stringify(body) });
    const json = await res.json().catch(() => null);
    if (!res.ok) throw new Error(json?.error?.message || 'Request failed.');
    return json;
  }

  async function create() {
    setBusy('create'); setMessage(''); setError('');
    try {
      const json = await send('/api/zos/v1/automation', 'POST', draft);
      setItems((prev) => [...prev, json.data.item]);
      setDraft({ name: '', task: Object.keys(tasks)[0] ?? 'publish_scheduled_content', interval_minutes: 60 });
      setMessage('Automation created.');
      router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : 'Create failed.'); } finally { setBusy(null); }
  }

  async function patch(item: Automation, patchBody: Partial<Automation>) {
    setBusy(`patch-${item.id}`); setMessage(''); setError('');
    try {
      const json = await send('/api/zos/v1/automation', 'PATCH', { id: item.id, ...patchBody });
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, ...json.data.item } : i)));
      setMessage('Automation updated.');
      router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : 'Update failed.'); } finally { setBusy(null); }
  }

  async function remove(item: Automation) {
    if (!window.confirm(`Delete automation "${item.name}"?`)) return;
    setBusy(`del-${item.id}`); setMessage(''); setError('');
    try {
      await send('/api/zos/v1/automation', 'DELETE', { id: item.id });
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      setMessage('Automation deleted.');
      router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : 'Delete failed.'); } finally { setBusy(null); }
  }

  async function run(item: Automation) {
    setBusy(`run-${item.id}`); setMessage(''); setError('');
    try {
      const json = await send(`/api/zos/v1/automation/${item.id}/run`, 'POST');
      setMessage(`Ran "${item.name}": ${json.data.status}. ${json.data.output ?? ''}`);
      router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : 'Run failed.'); } finally { setBusy(null); }
  }

  async function runDue() {
    setBusy('run-due'); setMessage(''); setError('');
    try {
      const json = await send('/api/zos/v1/automation/run-due', 'POST');
      setMessage(`Executed ${json.data.executed} due automation(s).`);
      router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : 'Run due failed.'); } finally { setBusy(null); }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] tracking-[0.28em] uppercase text-gold/75">ZOS Studio Directorate</p>
          <h1 className="font-heading text-3xl mt-2 text-ivory">Automation</h1>
          <p className="text-sm text-muted mt-2">Scheduled, server-side tasks executed against the ZOS data layer. Every run is recorded.</p>
        </div>
        {canManage && (
          <div className="flex gap-2">
            <button disabled={busy === 'run-due'} onClick={runDue} className="inline-flex items-center gap-2 border border-white/15 px-4 py-2 text-sm text-ivory disabled:opacity-50">
              {busy === 'run-due' ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />} Run due now
            </button>
          </div>
        )}
      </div>

      {message && <p className="text-sm text-emerald-300 border border-emerald-500/30 bg-emerald-500/5 px-4 py-3 break-words">{message}</p>}
      {error && <p className="text-sm text-red-300 border border-red-500/30 bg-red-500/5 px-4 py-3">{error}</p>}

      {canManage && (
        <section className="border border-white/10 bg-[#09131d]/60 p-5 space-y-3">
          <h2 className="font-heading text-xl text-ivory flex items-center gap-2"><Plus size={16} className="text-gold/80" /> New automation</h2>
          <div className="grid gap-2 md:grid-cols-[1.4fr_1.4fr_0.6fr_auto]">
            <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Automation name" className="bg-[#050b12] border border-white/10 px-3 py-2 text-sm text-ivory" />
            <select value={draft.task} onChange={(e) => setDraft({ ...draft, task: e.target.value })} className="bg-[#050b12] border border-white/10 px-3 py-2 text-sm text-ivory">
              {Object.entries(tasks).map(([key, meta]) => <option key={key} value={key}>{meta.label}</option>)}
            </select>
            <input type="number" min={1} value={draft.interval_minutes} onChange={(e) => setDraft({ ...draft, interval_minutes: Number(e.target.value) })} className="bg-[#050b12] border border-white/10 px-3 py-2 text-sm text-ivory" />
            <button disabled={busy === 'create'} onClick={create} className="inline-flex items-center gap-2 border border-gold/40 bg-gold/10 px-4 py-2 text-sm text-gold disabled:opacity-50">{busy === 'create' ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />} Create</button>
          </div>
          <p className="text-xs text-muted">Interval is in minutes. Tasks: {Object.values(tasks).map((t) => t.label).join(', ')}.</p>
        </section>
      )}

      <div className="space-y-3">
        {items.length === 0 && <p className="text-sm text-muted border border-white/10 bg-[#09131d]/60 p-5">No automations configured.</p>}
        {items.map((item) => (
          <div key={item.id} className="border border-white/10 bg-[#09131d]/60 p-5 grid gap-3 lg:grid-cols-[1.4fr_1.2fr_0.7fr_auto] lg:items-center">
            <div>
              {canManage ? <input value={item.name} onChange={(e) => setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, name: e.target.value } : i)))} className="w-full bg-transparent border-b border-white/10 text-ivory font-heading text-lg" /> : <div className="font-heading text-lg text-ivory">{item.name}</div>}
              <div className="text-xs text-muted mt-1">{tasks[item.task]?.label ?? item.task}</div>
            </div>
            <div className="text-xs text-muted space-y-1">
              <div className="flex items-center gap-1"><Clock size={12} /> every {item.interval_minutes} min</div>
              <div>Last run: {fmt(item.last_run_at)} {item.last_status ? `· ${item.last_status}` : ''}</div>
              {item.last_output && <div className="text-[10px] break-words">{item.last_output}</div>}
            </div>
            <div>
              {canManage ? (
                <select value={item.enabled ? 'on' : 'off'} onChange={(e) => patch(item, { enabled: e.target.value === 'on' })} className="bg-[#050b12] border border-white/10 px-2 py-1 text-xs text-ivory">
                  <option value="on">Enabled</option><option value="off">Disabled</option>
                </select>
              ) : <span className={`text-xs ${item.enabled ? 'text-emerald-300' : 'text-muted'}`}>{item.enabled ? 'Enabled' : 'Disabled'}</span>}
            </div>
            {canManage && (
              <div className="flex flex-wrap gap-1">
                <button disabled={busy === `run-${item.id}`} onClick={() => run(item)} className="inline-flex items-center gap-1 border border-gold/30 px-2 py-1 text-[11px] text-gold disabled:opacity-50">{busy === `run-${item.id}` ? <Loader2 size={11} className="animate-spin" /> : <Play size={11} />} Run</button>
                <button disabled={busy === `patch-${item.id}`} onClick={() => patch(item, { name: item.name, interval_minutes: item.interval_minutes, enabled: item.enabled })} className="inline-flex items-center gap-1 border border-white/15 px-2 py-1 text-[11px] text-muted disabled:opacity-50"><Save size={11} /> Save</button>
                <button disabled={busy === `del-${item.id}`} onClick={() => remove(item)} className="inline-flex items-center gap-1 border border-red-500/30 px-2 py-1 text-[11px] text-red-300 disabled:opacity-50"><Trash2 size={11} /> Delete</button>
              </div>
            )}
          </div>
        ))}
      </div>

      <section className="border border-white/10 bg-[#09131d]/60 p-5 overflow-x-auto">
        <h2 className="font-heading text-xl text-ivory mb-3 flex items-center gap-2"><Power size={16} className="text-gold/80" /> Recent runs</h2>
        <table className="w-full text-sm">
          <thead><tr className="text-left text-muted border-b border-white/10"><th className="p-2">Started</th><th className="p-2">Automation</th><th className="p-2">Task</th><th className="p-2">Status</th><th className="p-2">Output</th></tr></thead>
          <tbody>
            {runs.length === 0 && <tr><td colSpan={5} className="p-2 text-muted">No automation runs yet.</td></tr>}
            {runs.map((r) => (
              <tr key={String(r.id)} className="border-b border-white/5">
                <td className="p-2 text-muted text-xs">{fmt(r.started_at)}</td>
                <td className="p-2 text-ivory">{r.name || '—'}</td>
                <td className="p-2 text-muted text-xs">{tasks[r.task]?.label ?? r.task}</td>
                <td className={`p-2 text-xs ${r.status === 'success' ? 'text-emerald-300' : r.status === 'failed' ? 'text-red-300' : 'text-muted'}`}>{r.status}</td>
                <td className="p-2 text-muted text-xs break-words">{r.output || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
