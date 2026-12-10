'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Send, ShieldAlert, Check, X, Power } from 'lucide-react';
import { zosMutate } from '@/lib/zos/client-fetch';

type ActionRow = {
  id: number;
  task: string;
  autonomy_level: string;
  status: string;
  model: string | null;
  output: string | null;
  error: string | null;
  actor_email: string | null;
  approved_at: string | null;
  created_at: string;
};

type Provider = { key: string; name: string; enabled: boolean; apiKeyConfigured: boolean };

function fmt(value: string | null): string {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString();
}

const LEVELS = [
  { value: 'L0', label: 'L0 — Observation' },
  { value: 'L1', label: 'L1 — Analysis & Recommendation' },
  { value: 'L2', label: 'L2 — Explicit Approval Required' },
  { value: 'L3', label: 'L3 — Policy-Controlled Automation (requires approval/policy)' },
  { value: 'L4', label: 'L4 — Coordinated Agents (requires approval/policy)' },
];

export function AiConsole({
  providers,
  initialActions,
  killSwitchActive,
  canManage,
}: {
  providers: Provider[];
  initialActions: ActionRow[];
  killSwitchActive: boolean;
  canManage: boolean;
}) {
  const router = useRouter();
  const [actions, setActions] = useState(initialActions);
  const [task, setTask] = useState('');
  const [level, setLevel] = useState('L1');
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [killSwitch, setKillSwitch] = useState(killSwitchActive);

  async function submitTask() {
    if (!task.trim()) { setError('Task description is required.'); return; }
    setBusy('submit'); setMessage(''); setError('');
    try {
      const res = await zosMutate('/api/zos/v1/ai', {
        method: 'POST',
        body: JSON.stringify({ task: task.trim(), context: { source: 'zos-console' }, requestedLevel: level, structuredOutput: true }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok && res.status !== 202) throw new Error(json?.error?.message || 'AI task failed.');
      const data = json?.data;
      if (data?.requiresApproval) {
        setMessage(`Task submitted. Approval required (${level}). Approval id: ${data.approvalId ?? 'pending'}.`);
      } else if (data?.success) {
        setMessage(`Task executed (${data.model ?? 'local'}). ${String(data.output ?? '').slice(0, 200)}`);
      } else {
        setMessage(data?.error || 'Task submitted.');
      }
      setTask('');
      router.refresh();
      // Refresh actions list
      const h = await fetch('/api/zos/v1/ai?action=history&limit=100', { credentials: 'include' });
      const hj = await h.json().catch(() => null);
      if (h.ok && hj?.data?.history && Array.isArray(hj.data.history)) {
        setActions((hj.data.history as Array<Record<string, unknown>>).map((a) => ({
          id: Number(a.id),
          task: String(a.task ?? ''),
          autonomy_level: String((a.autonomyLevel ?? a.autonomy_level) ?? ''),
          status: String(a.status ?? ''),
          model: a.model == null ? null : String(a.model),
          output: a.output == null ? null : String(a.output),
          error: a.error == null ? null : String(a.error),
          actor_email: a.actorEmail == null && a.actor_email == null ? null : String((a.actorEmail ?? a.actor_email) ?? ''),
          approved_at: a.approvedAt == null && a.approved_at == null ? null : String((a.approvedAt ?? a.approved_at) ?? ''),
          created_at: String((a.createdAt ?? a.created_at) ?? new Date().toISOString()),
        })));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Task submission failed.');
    } finally { setBusy(null); }
  }

  async function decide(id: number, action: 'approve' | 'reject') {
    setBusy(`${action}-${id}`); setMessage(''); setError('');
    try {
      const res = await zosMutate('/api/zos/v1/ai', {
        method: 'PATCH',
        body: JSON.stringify({ action, id, reason: action === 'reject' ? 'Rejected by administrator.' : undefined }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.error?.message || `Failed to ${action}.`);
      setMessage(`Action ${id} ${action}d.`);
      router.refresh();
      setActions((prev) => prev.map((a) => a.id === id ? { ...a, status: action === 'approve' ? 'approved' : 'rejected' } : a));
    } catch (e) {
      setError(e instanceof Error ? e.message : `Failed to ${action}.`);
    } finally { setBusy(null); }
  }

  async function toggleKillSwitch() {
    if (!canManage) return;
    const next = !killSwitch;
    if (!window.confirm(`${next ? 'Enable' : 'Disable'} the AI kill switch? ${next ? 'This will block AI execution.' : 'This will allow governed AI execution.'}`)) return;
    setBusy('killswitch'); setMessage(''); setError('');
    try {
      const res = await zosMutate('/api/zos/v1/ai', { method: 'PATCH', body: JSON.stringify({ action: 'killswitch', enabled: next }) });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.error?.message || 'Failed to update kill switch.');
      setKillSwitch(Boolean(json?.data?.killswitch?.enabled));
      setMessage(`Kill switch ${next ? 'enabled' : 'disabled'}.`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Kill switch update failed.');
    } finally { setBusy(null); }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] tracking-[0.28em] uppercase text-gold/75">AI Orchestration</p>
        <h1 className="font-heading text-3xl mt-2 text-ivory">AI Governance & Orchestration</h1>
        <p className="text-sm text-muted mt-2">Submit AI tasks, review governance actions, and manage the autonomy kill switch. All AI activity is audited.</p>
      </div>

      {message && <p className="text-sm text-emerald-300 border border-emerald-500/30 bg-emerald-500/5 px-4 py-3 break-words">{message}</p>}
      {error && <p className="text-sm text-red-300 border border-red-500/30 bg-red-500/5 px-4 py-3">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="border border-white/10 bg-[#09131d]/60 p-4">
          <div className="text-[10px] uppercase tracking-[0.14em] text-gold/75">Providers</div>
          <div className="text-xl text-ivory mt-1">{providers.length}</div>
          <div className="text-[10px] text-muted mt-1">{providers.filter((p) => p.enabled || p.apiKeyConfigured).length} configured</div>
        </div>
        <div className="border border-white/10 bg-[#09131d]/60 p-4">
          <div className="text-[10px] uppercase tracking-[0.14em] text-gold/75">AI Actions</div>
          <div className="text-xl text-ivory mt-1">{actions.length}</div>
          <div className="text-[10px] text-muted mt-1">{actions.filter((a) => a.status === 'executed').length} executed</div>
        </div>
        <div className="border border-white/10 bg-[#09131d]/60 p-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-[10px] uppercase tracking-[0.14em] text-gold/75">Kill Switch</div>
              <div className={`text-xl mt-1 ${killSwitch ? 'text-red-300' : 'text-emerald-300'}`}>{killSwitch ? 'ACTIVE' : 'INACTIVE'}</div>
              <div className="text-[10px] text-muted mt-1">{canManage ? 'Admin controlled' : 'Read-only'}</div>
            </div>
            {canManage && (
              <button disabled={busy === 'killswitch'} onClick={toggleKillSwitch} className={`inline-flex items-center gap-1 border px-3 py-2 text-xs disabled:opacity-50 ${killSwitch ? 'border-emerald-500/40 text-emerald-300' : 'border-red-500/40 text-red-300'}`}>
                {busy === 'killswitch' ? <Loader2 size={13} className="animate-spin" /> : <Power size={13} />} {killSwitch ? 'Disable' : 'Enable'}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="border border-white/10 bg-[#09131d]/60 p-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="bg-gold/10 p-2 rounded"><ShieldAlert size={18} className="text-gold" /></div>
            <h2 className="text-lg text-ivory font-heading">Submit AI Task</h2>
          </div>
          {killSwitch && <div className="mb-4 p-2 rounded bg-red-500/10 border border-red-500/20 text-[11px] text-red-300">AI kill switch is ACTIVE — execution is blocked.</div>}
          <div className="space-y-3">
            <label className="text-xs uppercase tracking-[0.14em] text-muted">Task description</label>
            <textarea value={task} onChange={(e) => setTask(e.target.value)} className="w-full bg-[#02060a]/50 border border-white/10 rounded p-3 text-sm text-ivory focus:border-gold outline-none" rows={4} placeholder="e.g. Review Q3 product roadmap and recommend priority changes" />
            <label className="text-xs uppercase tracking-[0.14em] text-muted">Autonomy level</label>
            <select value={level} onChange={(e) => setLevel(e.target.value)} className="w-full bg-[#02060a]/50 border border-white/10 rounded p-2 text-sm text-ivory focus:border-gold outline-none">
              {LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
            <div className="pt-1 text-[10px] text-muted">Default maximum autonomy: L1. L2+ requires explicit human approval. No unrestricted AI access. All actions are audited.</div>
            <button disabled={!canManage || busy === 'submit' || !task.trim()} onClick={submitTask} className="w-full mt-2 inline-flex items-center justify-center gap-2 border border-gold/40 bg-gold/10 px-4 py-2 text-sm text-gold disabled:opacity-50">
              {busy === 'submit' ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />} Submit Task
            </button>
            {!canManage && <p className="text-[10px] text-muted">Requires `security.manage` permission.</p>}
          </div>
        </div>

        <div className="border border-white/10 bg-[#09131d]/60 p-5">
          <h2 className="text-lg text-ivory font-heading mb-4">Providers</h2>
          <div className="space-y-2">
            {providers.map((p) => (
              <div key={p.key} className="flex items-center justify-between p-2 bg-[#02060a]/30 rounded border border-white/5">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${p.enabled || p.apiKeyConfigured ? 'bg-emerald-500' : 'bg-white/20'}`} />
                  <span className="text-sm text-ivory">{p.name}</span>
                </div>
                <span className={`text-xs ${p.apiKeyConfigured ? 'text-emerald-300' : 'text-muted'}`}>{p.apiKeyConfigured ? 'Credentials configured' : 'Not configured (fallback only)'}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 text-[10px] text-muted">AI providers require owner-supplied credentials. Configure ANTHROPIC_API_KEY or OPENAI_API_KEY in the environment to enable live AI. Without credentials, the local fallback provides structured recommendations only (no external calls).</div>
        </div>
      </div>

      <div className="border border-white/10 bg-[#09131d]/60 p-5">
        <h2 className="text-lg text-ivory font-heading mb-4">Governance Actions</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-ivory border-collapse">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left pb-2 text-xs uppercase text-muted">ID</th>
                <th className="text-left pb-2 text-xs uppercase text-muted">Task</th>
                <th className="text-left pb-2 text-xs uppercase text-muted">Level</th>
                <th className="text-left pb-2 text-xs uppercase text-muted">Status</th>
                <th className="text-left pb-2 text-xs uppercase text-muted">Actor</th>
                <th className="text-left pb-2 text-xs uppercase text-muted">Created</th>
                <th className="text-right pb-2 text-xs uppercase text-muted">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {actions.map((a) => (
                <tr key={a.id} className="hover:bg-white/[0.02]">
                  <td className="py-2 text-xs text-muted">{a.id}</td>
                  <td className="py-2 max-w-[260px]"><div className="truncate" title={a.task}>{a.task}</div>{a.error && <div className="text-[10px] text-red-300 truncate" title={a.error}>{a.error}</div>}</td>
                  <td className="py-2 text-xs text-muted">{a.autonomy_level}</td>
                  <td className="py-2">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] ${a.status === 'executed' || a.status === 'approved' ? 'bg-emerald-500/10 text-emerald-300' : a.status === 'pending' ? 'bg-amber-500/10 text-amber-300' : a.status === 'rejected' || a.status === 'failed' ? 'bg-red-500/10 text-red-300' : 'bg-white/10 text-muted'}`}>{a.status}</span>
                  </td>
                  <td className="py-2 text-xs text-muted truncate max-w-[140px]">{a.actor_email ?? 'system'}</td>
                  <td className="py-2 text-xs text-muted">{fmt(a.created_at)}</td>
                  <td className="py-2 text-right">
                    {canManage && a.status === 'pending' ? (
                      <div className="inline-flex gap-1">
                        <button disabled={busy === `approve-${a.id}`} onClick={() => decide(a.id, 'approve')} className="inline-flex items-center gap-1 border border-emerald-500/30 px-2 py-1 text-[10px] text-emerald-300 disabled:opacity-50"><Check size={10} /> Approve</button>
                        <button disabled={busy === `reject-${a.id}`} onClick={() => decide(a.id, 'reject')} className="inline-flex items-center gap-1 border border-red-500/30 px-2 py-1 text-[10px] text-red-300 disabled:opacity-50"><X size={10} /> Reject</button>
                      </div>
                    ) : <span className="text-[10px] text-muted">{a.approved_at ? `decided ${fmt(a.approved_at)}` : '—'}</span>}
                  </td>
                </tr>
              ))}
              {actions.length === 0 && <tr><td colSpan={7} className="py-4 text-center text-xs text-muted">No AI governance actions recorded.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
