'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Plus, ShieldCheck, KeyRound, Unlock, Ban, Loader2, Search, XCircle } from 'lucide-react';
import { CONTROL_ROOM_ROLES, CONTROL_ROOM_ROLE_LABELS, type ControlRoomRole } from '@/lib/control-room/rbac';
import { zosMutate } from '@/lib/zos/client-fetch';

interface UserRow {
  id: number;
  full_name: string;
  email: string;
  role: string;
  account_status: string;
  department: string | null;
  mfa_enabled: boolean;
  last_login_at: string | null;
  login_attempts: number;
  lock_until: string | null;
}
interface SessionRow {
  id: string;
  user_id: number;
  email: string;
  full_name: string;
  role: string;
  created_at: string | null;
  last_seen_at: string | null;
  expires_at: string | null;
  revoked: boolean;
  mfa_verified: boolean;
  ip: string | null;
  user_agent: string | null;
}
interface AuditRow {
  id: string | number;
  created_at: string | null;
  actor_email: string | null;
  actor_role: string | null;
  action: string;
  resource_type: string | null;
  summary: string | null;
  ip: string | null;
}

const STATUSES = ['active', 'suspended', 'locked'];

function fmt(value: string | null): string {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString();
}

export function SecurityConsole({
  users,
  sessions,
  audits,
  currentSessionId,
  canManage,
}: {
  users: UserRow[];
  sessions: SessionRow[];
  audits: AuditRow[];
  currentSessionId: string;
  canManage: boolean;
}) {
  const router = useRouter();
  const [rows, setRows] = useState<UserRow[]>(users);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [auditQuery, setAuditQuery] = useState('');
  const [newUser, setNewUser] = useState({ full_name: '', email: '', role: 'read_only_observer', department: '', password: '' });

  const filteredAudits = useMemo(() => {
    const q = auditQuery.trim().toLowerCase();
    if (!q) return audits;
    return audits.filter((a) =>
      [a.action, a.actor_email, a.actor_role, a.resource_type, a.summary].some((v) => (v ?? '').toLowerCase().includes(q)),
    );
  }, [audits, auditQuery]);

  function patchRow(id: number, patch: Partial<UserRow>) {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }

  async function saveUser(row: UserRow) {
    setBusy(`user-${row.id}`); setMessage(''); setError('');
    try {
      const res = await zosMutate(`/api/zos/v1/users/${row.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          full_name: row.full_name,
          role: row.role,
          account_status: row.account_status,
          department: row.department,
          mfa_enabled: row.mfa_enabled,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) { setError(json?.error?.message || 'Update failed.'); return; }
      setMessage(`Updated ${row.email}.`);
      router.refresh();
    } catch { setError('Network error while saving user.'); } finally { setBusy(null); }
  }

  async function quickAction(row: UserRow, body: Record<string, unknown>, label: string) {
    setBusy(`act-${row.id}`); setMessage(''); setError('');
    try {
      const res = await zosMutate(`/api/zos/v1/users/${row.id}`, { method: 'PATCH', body: JSON.stringify(body) });
      const json = await res.json().catch(() => null);
      if (!res.ok) { setError(json?.error?.message || `${label} failed.`); return; }
      setMessage(`${label} completed for ${row.email}.`);
      router.refresh();
    } catch { setError('Network error.'); } finally { setBusy(null); }
  }

  async function resetPassword(row: UserRow) {
    const password = window.prompt(`New password for ${row.email} (min 12 characters)`);
    if (!password) return;
    await quickAction(row, { password }, 'Password reset');
  }

  async function createUser() {
    setBusy('create'); setMessage(''); setError('');
    try {
      const res = await zosMutate('/api/zos/v1/users', { method: 'POST', body: JSON.stringify(newUser) });
      const json = await res.json().catch(() => null);
      if (!res.ok) { setError(json?.error?.message || 'Create failed.'); return; }
      setNewUser({ full_name: '', email: '', role: 'read_only_observer', department: '', password: '' });
      setMessage('User account created.');
      router.refresh();
    } catch { setError('Network error while creating user.'); } finally { setBusy(null); }
  }

  async function revokeSession(id: string) {
    setBusy(`session-${id}`); setMessage(''); setError('');
    try {
      const res = await zosMutate(`/api/zos/v1/sessions/${id}`, { method: 'DELETE' });
      const json = await res.json().catch(() => null);
      if (!res.ok) { setError(json?.error?.message || 'Revoke failed.'); return; }
      setMessage('Session revoked.');
      router.refresh();
    } catch { setError('Network error while revoking session.'); } finally { setBusy(null); }
  }

  const activeSessions = sessions.filter((s) => !s.revoked && (!s.expires_at || new Date(s.expires_at).getTime() > Date.now()));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] tracking-[0.28em] uppercase text-gold/75">ZOS Studio Directorate</p>
        <h1 className="font-heading text-3xl mt-2 text-ivory">Security &amp; Governance</h1>
        <p className="text-sm text-muted mt-2">Native ZOS identity, RBAC and session control. All changes are enforced server-side and written to the ZOS audit trail.</p>
      </div>

      {message && <p className="text-sm text-emerald-300 border border-emerald-500/30 bg-emerald-500/5 px-4 py-3">{message}</p>}
      {error && <p className="text-sm text-red-300 border border-red-500/30 bg-red-500/5 px-4 py-3">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="User accounts" value={String(rows.length)} />
        <Stat label="Active sessions" value={String(activeSessions.length)} />
        <Stat label="Roles defined" value={String(CONTROL_ROOM_ROLES.length)} />
        <Stat label="Audit events shown" value={String(audits.length)} />
      </div>

      {canManage && (
        <section className="border border-white/10 bg-[#09131d]/60 p-5 space-y-3">
          <h2 className="font-heading text-xl text-ivory flex items-center gap-2"><Plus size={16} className="text-gold/80" /> Create user account</h2>
          <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-5">
            <input value={newUser.full_name} onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })} placeholder="Full name" className="bg-[#050b12] border border-white/10 px-3 py-2 text-sm text-ivory" />
            <input value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} placeholder="Email" type="email" className="bg-[#050b12] border border-white/10 px-3 py-2 text-sm text-ivory" />
            <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })} className="bg-[#050b12] border border-white/10 px-3 py-2 text-sm text-ivory">
              {CONTROL_ROOM_ROLES.map((role) => <option key={role} value={role}>{CONTROL_ROOM_ROLE_LABELS[role]}</option>)}
            </select>
            <input value={newUser.department} onChange={(e) => setNewUser({ ...newUser, department: e.target.value })} placeholder="Department (optional)" className="bg-[#050b12] border border-white/10 px-3 py-2 text-sm text-ivory" />
            <input value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} placeholder="Initial password (min 12)" type="password" className="bg-[#050b12] border border-white/10 px-3 py-2 text-sm text-ivory" />
          </div>
          <button disabled={busy === 'create'} onClick={createUser} className="inline-flex items-center gap-2 border border-gold/40 bg-gold/10 px-4 py-2 text-sm text-gold disabled:opacity-50">
            {busy === 'create' ? <Loader2 size={15} className="animate-spin" /> : <ShieldCheck size={15} />} Create account
          </button>
          <p className="text-xs text-muted">Passwords are hashed with PBKDF2-compatible format. Accounts are never created with default credentials.</p>
        </section>
      )}

      <section className="border border-white/10 bg-[#09131d]/60 p-5 overflow-x-auto">
        <h2 className="font-heading text-xl text-ivory mb-3">Users &amp; roles</h2>
        <table className="w-full text-sm">
          <thead><tr className="text-left text-muted border-b border-white/10"><th className="p-2">Name / email</th><th className="p-2">Role</th><th className="p-2">Status</th><th className="p-2">MFA</th><th className="p-2">Last login</th><th className="p-2">Actions</th></tr></thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-white/5">
                <td className="p-2">
                  <input value={row.full_name} onChange={(e) => patchRow(row.id, { full_name: e.target.value })} disabled={!canManage} className="w-full bg-transparent border-b border-white/10 text-ivory text-sm" />
                  <div className="text-xs text-muted mt-1">{row.email}</div>
                </td>
                <td className="p-2">
                  <select value={row.role} onChange={(e) => patchRow(row.id, { role: e.target.value })} disabled={!canManage} className="bg-[#050b12] border border-white/10 px-2 py-1 text-xs text-ivory">
                    {CONTROL_ROOM_ROLES.map((role: ControlRoomRole) => <option key={role} value={role}>{CONTROL_ROOM_ROLE_LABELS[role]}</option>)}
                    {!(CONTROL_ROOM_ROLES as readonly string[]).includes(row.role) && <option value={row.role}>{row.role} (legacy)</option>}
                  </select>
                </td>
                <td className="p-2">
                  <select value={row.account_status} onChange={(e) => patchRow(row.id, { account_status: e.target.value })} disabled={!canManage} className="bg-[#050b12] border border-white/10 px-2 py-1 text-xs text-ivory">
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
                <td className="p-2 text-muted text-xs">
                  <label className="flex items-center gap-1"><input type="checkbox" checked={row.mfa_enabled} onChange={(e) => patchRow(row.id, { mfa_enabled: e.target.checked })} disabled={!canManage} className="accent-[#c8a96b]" />{row.mfa_enabled ? 'on' : 'off'}</label>
                </td>
                <td className="p-2 text-muted text-xs">{fmt(row.last_login_at)}{row.lock_until && new Date(row.lock_until).getTime() > Date.now() ? <div className="text-red-300">locked</div> : null}</td>
                <td className="p-2">
                  {canManage && (
                    <div className="flex flex-wrap gap-1">
                      <button disabled={busy === `user-${row.id}`} onClick={() => saveUser(row)} className="inline-flex items-center gap-1 border border-gold/30 px-2 py-1 text-[11px] text-gold disabled:opacity-50"><Save size={11} /> Save</button>
                      <button disabled={busy === `act-${row.id}`} onClick={() => resetPassword(row)} className="inline-flex items-center gap-1 border border-white/15 px-2 py-1 text-[11px] text-muted"><KeyRound size={11} /> Password</button>
                      <button disabled={busy === `act-${row.id}`} onClick={() => quickAction(row, { unlock: true }, 'Unlock')} className="inline-flex items-center gap-1 border border-white/15 px-2 py-1 text-[11px] text-muted"><Unlock size={11} /> Unlock</button>
                      <button disabled={busy === `act-${row.id}`} onClick={() => quickAction(row, { account_status: 'suspended' }, 'Suspend')} className="inline-flex items-center gap-1 border border-red-500/30 px-2 py-1 text-[11px] text-red-300"><Ban size={11} /> Suspend</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="border border-white/10 bg-[#09131d]/60 p-5 overflow-x-auto">
        <h2 className="font-heading text-xl text-ivory mb-3">Active ZOS sessions</h2>
        <table className="w-full text-sm">
          <thead><tr className="text-left text-muted border-b border-white/10"><th className="p-2">User</th><th className="p-2">Created</th><th className="p-2">Last seen</th><th className="p-2">MFA</th><th className="p-2">IP</th><th className="p-2">Actions</th></tr></thead>
          <tbody>
            {activeSessions.length === 0 && <tr><td colSpan={6} className="p-2 text-muted">No active sessions.</td></tr>}
            {activeSessions.map((s) => (
              <tr key={s.id} className="border-b border-white/5">
                <td className="p-2 text-ivory">{s.full_name}<div className="text-xs text-muted">{s.email}</div></td>
                <td className="p-2 text-muted text-xs">{fmt(s.created_at)}</td>
                <td className="p-2 text-muted text-xs">{fmt(s.last_seen_at)}</td>
                <td className="p-2 text-muted text-xs">{s.mfa_verified ? 'verified' : 'unverified'}</td>
                <td className="p-2 text-muted text-xs font-mono">{s.ip ?? '—'}</td>
                <td className="p-2">
                  {canManage && (
                    <button disabled={busy === `session-${s.id}`} onClick={() => revokeSession(s.id)} className="inline-flex items-center gap-1 border border-red-500/30 px-2 py-1 text-[11px] text-red-300 disabled:opacity-50">
                      {busy === `session-${s.id}` ? <Loader2 size={11} className="animate-spin" /> : <XCircle size={11} />} {s.id === currentSessionId ? 'Revoke (this session)' : 'Revoke'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="border border-white/10 bg-[#09131d]/60 p-5 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="font-heading text-xl text-ivory">ZOS audit trail</h2>
          <label className="flex items-center gap-2 border border-white/10 px-2 py-1 text-xs text-muted"><Search size={12} /><input value={auditQuery} onChange={(e) => setAuditQuery(e.target.value)} placeholder="Filter events…" className="bg-transparent outline-none text-ivory w-48" /></label>
        </div>
        <table className="w-full text-sm">
          <thead><tr className="text-left text-muted border-b border-white/10"><th className="p-2">Time</th><th className="p-2">Actor</th><th className="p-2">Action</th><th className="p-2">Resource</th><th className="p-2">Summary</th><th className="p-2">IP</th></tr></thead>
          <tbody>
            {filteredAudits.length === 0 && <tr><td colSpan={6} className="p-2 text-muted">No matching audit events.</td></tr>}
            {filteredAudits.map((a) => (
              <tr key={String(a.id)} className="border-b border-white/5">
                <td className="p-2 text-muted text-xs">{fmt(a.created_at)}</td>
                <td className="p-2 text-muted text-xs">{a.actor_email || 'system'}<div className="text-[10px]">{a.actor_role || ''}</div></td>
                <td className="p-2 text-ivory text-xs">{a.action}</td>
                <td className="p-2 text-muted text-xs">{a.resource_type || '—'}</td>
                <td className="p-2 text-muted text-xs">{a.summary || '—'}</td>
                <td className="p-2 text-muted text-[10px] font-mono">{a.ip || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return <div className="border border-white/10 bg-[#09131d]/70 p-5"><div className="text-xs tracking-[0.14em] uppercase text-muted">{label}</div><div className="mt-3 text-2xl text-ivory font-heading">{value}</div></div>;
}
