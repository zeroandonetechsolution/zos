'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Save, Plus, Trash2, Loader2, Rocket, Flag, ExternalLink } from 'lucide-react';
import { zosMutate } from '@/lib/zos/client-fetch';

interface Product {
  id: number; name: string; slug: string; development_status: string; workflow_status: string; featured: boolean;
  updated_at: string | null; health: { score: number; missing: string[] };
}
interface Release {
  id: number; product_id: number; product_name: string; version: string; name: string | null; status: string;
  release_date: string | null; notes: string | null;
}
interface Milestone {
  id: number; product_id: number; product_name: string; title: string; status: string;
  due_date: string | null; notes: string | null;
}

const RELEASE_STATUSES = ['planned', 'in_progress', 'released', 'retired'];
const MILESTONE_STATUSES = ['planned', 'in_progress', 'done', 'blocked'];

export function ProductsConsole({ products, releases: initialReleases, milestones: initialMilestones, canManage }: {
  products: Product[];
  releases: Release[];
  milestones: Milestone[];
  canManage: boolean;
}) {
  const router = useRouter();
  const [releases, setReleases] = useState(initialReleases);
  const [milestones, setMilestones] = useState(initialMilestones);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [newRelease, setNewRelease] = useState({ product_id: products[0]?.id ?? 0, version: '', name: '', status: 'planned', release_date: '', notes: '' });
  const [newMilestone, setNewMilestone] = useState({ product_id: products[0]?.id ?? 0, title: '', status: 'planned', due_date: '', notes: '' });

  async function send(method: string, body: unknown) {
    const res = await zosMutate('/api/zos/v1/products/operations', { method, body: JSON.stringify(body) });
    const json = await res.json().catch(() => null);
    if (!res.ok) throw new Error(json?.error?.message || 'Request failed.');
    return json;
  }

  async function createRelease() {
    setBusy('release-create'); setMessage(''); setError('');
    try {
      const json = await send('POST', { entity: 'release', ...newRelease });
      const item = json.data.item;
      setReleases((prev) => [{ ...item, id: Number(item.id), product_id: Number(item.product_id), product_name: products.find((p) => p.id === Number(item.product_id))?.name ?? '', release_date: item.release_date ? String(item.release_date).slice(0, 10) : null }, ...prev]);
      setNewRelease({ ...newRelease, version: '', name: '', notes: '', release_date: '' });
      setMessage('Release created.'); router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : 'Create failed.'); } finally { setBusy(null); }
  }
  async function saveRelease(row: Release) {
    setBusy(`release-${row.id}`); setMessage(''); setError('');
    try { await send('PATCH', { entity: 'release', ...row }); setMessage(`Saved release ${row.version}.`); router.refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Save failed.'); } finally { setBusy(null); }
  }
  async function removeRelease(row: Release) {
    if (!window.confirm(`Delete release ${row.version}?`)) return;
    setBusy(`release-${row.id}`); setMessage(''); setError('');
    try { await send('DELETE', { entity: 'release', id: row.id }); setReleases((prev) => prev.filter((r) => r.id !== row.id)); setMessage('Release deleted.'); router.refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Delete failed.'); } finally { setBusy(null); }
  }

  async function createMilestone() {
    setBusy('milestone-create'); setMessage(''); setError('');
    try {
      const json = await send('POST', { entity: 'milestone', ...newMilestone });
      const item = json.data.item;
      setMilestones((prev) => [{ ...item, id: Number(item.id), product_id: Number(item.product_id), product_name: products.find((p) => p.id === Number(item.product_id))?.name ?? '', due_date: item.due_date ? String(item.due_date).slice(0, 10) : null }, ...prev]);
      setNewMilestone({ ...newMilestone, title: '', notes: '', due_date: '' });
      setMessage('Milestone created.'); router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : 'Create failed.'); } finally { setBusy(null); }
  }
  async function saveMilestone(row: Milestone) {
    setBusy(`milestone-${row.id}`); setMessage(''); setError('');
    try { await send('PATCH', { entity: 'milestone', ...row }); setMessage(`Saved milestone "${row.title}".`); router.refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Save failed.'); } finally { setBusy(null); }
  }
  async function removeMilestone(row: Milestone) {
    if (!window.confirm(`Delete milestone "${row.title}"?`)) return;
    setBusy(`milestone-${row.id}`); setMessage(''); setError('');
    try { await send('DELETE', { entity: 'milestone', id: row.id }); setMilestones((prev) => prev.filter((m) => m.id !== row.id)); setMessage('Milestone deleted.'); router.refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Delete failed.'); } finally { setBusy(null); }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] tracking-[0.28em] uppercase text-gold/75">ZOS Studio Directorate</p>
        <h1 className="font-heading text-3xl mt-2 text-ivory">Product Directorate</h1>
        <p className="text-sm text-muted mt-2">Product lifecycle records, releases, milestones and content completeness. Public product presentation is managed in application content.</p>
      </div>

      {message && <p className="text-sm text-emerald-300 border border-emerald-500/30 bg-emerald-500/5 px-4 py-3">{message}</p>}
      {error && <p className="text-sm text-red-300 border border-red-500/30 bg-red-500/5 px-4 py-3">{error}</p>}

      <section className="border border-white/10 bg-[#09131d]/60 p-5 overflow-x-auto">
        <h2 className="font-heading text-xl text-ivory mb-3">Product portfolio &amp; health</h2>
        <table className="w-full text-sm">
          <thead><tr className="text-left text-muted border-b border-white/10"><th className="p-2">Product</th><th className="p-2">Status</th><th className="p-2">Workflow</th><th className="p-2">Completeness</th><th className="p-2">Missing fields</th><th className="p-2" /></tr></thead>
          <tbody>
            {products.length === 0 && <tr><td colSpan={6} className="p-2 text-muted">No products found.</td></tr>}
            {products.map((p) => (
              <tr key={p.id} className="border-b border-white/5">
                <td className="p-2 text-ivory">{p.name}<div className="text-xs text-muted">{p.slug}</div></td>
                <td className="p-2 text-muted">{p.development_status}</td>
                <td className="p-2 text-muted">{p.workflow_status}</td>
                <td className="p-2"><div className="flex items-center gap-2"><div className="h-1.5 w-24 bg-white/5"><div className={`h-1.5 ${p.health.score >= 75 ? 'bg-emerald-400/60' : p.health.score >= 40 ? 'bg-amber-400/60' : 'bg-red-400/60'}`} style={{ width: `${p.health.score}%` }} /></div><span className="text-xs text-muted">{p.health.score}%</span></div></td>
                <td className="p-2 text-xs text-muted">{p.health.missing.length ? p.health.missing.join(', ') : 'Complete'}</td>
                <td className="p-2"><Link href={`/zos/website/collections/products/${p.id}`} className="inline-flex items-center gap-1 text-xs text-gold/85 hover:text-gold"><ExternalLink size={12} /> Edit</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="border border-white/10 bg-[#09131d]/60 p-5 space-y-4">
        <h2 className="font-heading text-xl text-ivory flex items-center gap-2"><Rocket size={16} className="text-gold/80" /> Releases</h2>
        {canManage && (
          <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-6">
            <select value={newRelease.product_id} onChange={(e) => setNewRelease({ ...newRelease, product_id: Number(e.target.value) })} className="bg-[#050b12] border border-white/10 px-2 py-2 text-sm text-ivory">{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
            <input value={newRelease.version} onChange={(e) => setNewRelease({ ...newRelease, version: e.target.value })} placeholder="Version" className="bg-[#050b12] border border-white/10 px-2 py-2 text-sm text-ivory" />
            <input value={newRelease.name} onChange={(e) => setNewRelease({ ...newRelease, name: e.target.value })} placeholder="Release name" className="bg-[#050b12] border border-white/10 px-2 py-2 text-sm text-ivory" />
            <select value={newRelease.status} onChange={(e) => setNewRelease({ ...newRelease, status: e.target.value })} className="bg-[#050b12] border border-white/10 px-2 py-2 text-sm text-ivory">{RELEASE_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select>
            <input type="date" value={newRelease.release_date} onChange={(e) => setNewRelease({ ...newRelease, release_date: e.target.value })} className="bg-[#050b12] border border-white/10 px-2 py-2 text-sm text-ivory" />
            <button disabled={busy === 'release-create'} onClick={createRelease} className="inline-flex items-center justify-center gap-1 border border-gold/40 bg-gold/10 px-3 py-2 text-sm text-gold disabled:opacity-50">{busy === 'release-create' ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Add</button>
          </div>
        )}
        <div className="space-y-2">
          {releases.length === 0 && <p className="text-sm text-muted">No releases recorded.</p>}
          {releases.map((r) => (
            <div key={r.id} className="grid gap-2 md:grid-cols-[1.2fr_0.7fr_1fr_0.8fr_0.9fr_1.2fr_auto] md:items-center border border-white/10 p-2">
              <span className="text-xs text-muted">{r.product_name}</span>
              <input value={r.version} onChange={(e) => setReleases((prev) => prev.map((x) => x.id === r.id ? { ...x, version: e.target.value } : x))} disabled={!canManage} className="bg-[#050b12] border border-white/10 px-2 py-1 text-xs text-ivory" />
              <input value={r.name ?? ''} onChange={(e) => setReleases((prev) => prev.map((x) => x.id === r.id ? { ...x, name: e.target.value } : x))} disabled={!canManage} placeholder="Name" className="bg-[#050b12] border border-white/10 px-2 py-1 text-xs text-ivory" />
              <select value={r.status} onChange={(e) => setReleases((prev) => prev.map((x) => x.id === r.id ? { ...x, status: e.target.value } : x))} disabled={!canManage} className="bg-[#050b12] border border-white/10 px-2 py-1 text-xs text-ivory">{RELEASE_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select>
              <input type="date" value={r.release_date ?? ''} onChange={(e) => setReleases((prev) => prev.map((x) => x.id === r.id ? { ...x, release_date: e.target.value } : x))} disabled={!canManage} className="bg-[#050b12] border border-white/10 px-2 py-1 text-xs text-ivory" />
              <input value={r.notes ?? ''} onChange={(e) => setReleases((prev) => prev.map((x) => x.id === r.id ? { ...x, notes: e.target.value } : x))} disabled={!canManage} placeholder="Notes" className="bg-[#050b12] border border-white/10 px-2 py-1 text-xs text-ivory" />
              <div className="flex gap-1">
                {canManage && <button disabled={busy === `release-${r.id}`} onClick={() => saveRelease(r)} className="inline-flex items-center gap-1 border border-gold/30 px-2 py-1 text-[11px] text-gold disabled:opacity-50">{busy === `release-${r.id}` ? <Loader2 size={11} className="animate-spin" /> : <Save size={11} />}</button>}
                {canManage && <button disabled={busy === `release-${r.id}`} onClick={() => removeRelease(r)} className="border border-red-500/30 px-2 py-1 text-[11px] text-red-300"><Trash2 size={11} /></button>}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="border border-white/10 bg-[#09131d]/60 p-5 space-y-4">
        <h2 className="font-heading text-xl text-ivory flex items-center gap-2"><Flag size={16} className="text-gold/80" /> Roadmap milestones</h2>
        {canManage && (
          <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-6">
            <select value={newMilestone.product_id} onChange={(e) => setNewMilestone({ ...newMilestone, product_id: Number(e.target.value) })} className="bg-[#050b12] border border-white/10 px-2 py-2 text-sm text-ivory">{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
            <input value={newMilestone.title} onChange={(e) => setNewMilestone({ ...newMilestone, title: e.target.value })} placeholder="Milestone title" className="bg-[#050b12] border border-white/10 px-2 py-2 text-sm text-ivory" />
            <select value={newMilestone.status} onChange={(e) => setNewMilestone({ ...newMilestone, status: e.target.value })} className="bg-[#050b12] border border-white/10 px-2 py-2 text-sm text-ivory">{MILESTONE_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select>
            <input type="date" value={newMilestone.due_date} onChange={(e) => setNewMilestone({ ...newMilestone, due_date: e.target.value })} className="bg-[#050b12] border border-white/10 px-2 py-2 text-sm text-ivory" />
            <input value={newMilestone.notes} onChange={(e) => setNewMilestone({ ...newMilestone, notes: e.target.value })} placeholder="Notes" className="bg-[#050b12] border border-white/10 px-2 py-2 text-sm text-ivory" />
            <button disabled={busy === 'milestone-create'} onClick={createMilestone} className="inline-flex items-center justify-center gap-1 border border-gold/40 bg-gold/10 px-3 py-2 text-sm text-gold disabled:opacity-50">{busy === 'milestone-create' ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Add</button>
          </div>
        )}
        <div className="space-y-2">
          {milestones.length === 0 && <p className="text-sm text-muted">No milestones recorded.</p>}
          {milestones.map((m) => (
            <div key={m.id} className="grid gap-2 md:grid-cols-[1.2fr_1.4fr_0.8fr_0.9fr_1.2fr_auto] md:items-center border border-white/10 p-2">
              <span className="text-xs text-muted">{m.product_name}</span>
              <input value={m.title} onChange={(e) => setMilestones((prev) => prev.map((x) => x.id === m.id ? { ...x, title: e.target.value } : x))} disabled={!canManage} className="bg-[#050b12] border border-white/10 px-2 py-1 text-xs text-ivory" />
              <select value={m.status} onChange={(e) => setMilestones((prev) => prev.map((x) => x.id === m.id ? { ...x, status: e.target.value } : x))} disabled={!canManage} className="bg-[#050b12] border border-white/10 px-2 py-1 text-xs text-ivory">{MILESTONE_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select>
              <input type="date" value={m.due_date ?? ''} onChange={(e) => setMilestones((prev) => prev.map((x) => x.id === m.id ? { ...x, due_date: e.target.value } : x))} disabled={!canManage} className="bg-[#050b12] border border-white/10 px-2 py-1 text-xs text-ivory" />
              <input value={m.notes ?? ''} onChange={(e) => setMilestones((prev) => prev.map((x) => x.id === m.id ? { ...x, notes: e.target.value } : x))} disabled={!canManage} placeholder="Notes" className="bg-[#050b12] border border-white/10 px-2 py-1 text-xs text-ivory" />
              <div className="flex gap-1">
                {canManage && <button disabled={busy === `milestone-${m.id}`} onClick={() => saveMilestone(m)} className="inline-flex items-center gap-1 border border-gold/30 px-2 py-1 text-[11px] text-gold disabled:opacity-50">{busy === `milestone-${m.id}` ? <Loader2 size={11} className="animate-spin" /> : <Save size={11} />}</button>}
                {canManage && <button disabled={busy === `milestone-${m.id}`} onClick={() => removeMilestone(m)} className="border border-red-500/30 px-2 py-1 text-[11px] text-red-300"><Trash2 size={11} /></button>}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
