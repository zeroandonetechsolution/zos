'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Plus, Trash2, Loader2, Rocket, Flag } from 'lucide-react';
import { zosMutate } from '@/lib/zos/client-fetch';

interface Product {
  id: number; name: string; slug: string; tagline: string | null; category: string | null;
  development_status: string; workflow_status: string; featured: boolean;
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

export function ProductsConsole({ products: initialProducts, releases: initialReleases, milestones: initialMilestones, canManage }: {
  products: Product[];
  releases: Release[];
  milestones: Milestone[];
  canManage: boolean;
}) {
  const router = useRouter();
  const [products, setProducts] = useState(initialProducts);
  const [releases, setReleases] = useState(initialReleases);
  const [milestones, setMilestones] = useState(initialMilestones);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [newProduct, setNewProduct] = useState({ name: '', slug: '', tagline: '', category: '', development_status: 'in-development', workflow_status: 'draft', featured: false });
  const [newRelease, setNewRelease] = useState({ product_id: initialProducts[0]?.id ?? 0, version: '', name: '', status: 'planned', release_date: '', notes: '' });
  const [newMilestone, setNewMilestone] = useState({ product_id: initialProducts[0]?.id ?? 0, title: '', status: 'planned', due_date: '', notes: '' });

  async function send(method: string, body: unknown) {
    const res = await zosMutate('/api/zos/v1/products/operations', { method, body: JSON.stringify(body) });
    const json = await res.json().catch(() => null);
    if (!res.ok) throw new Error(json?.error?.message || 'Request failed.');
    return json;
  }

  async function createProduct() {
    setBusy('product-create'); setMessage(''); setError('');
    try {
      const res = await zosMutate('/api/zos/v1/products', { method: 'POST', body: JSON.stringify(newProduct) });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.error?.message || 'Create failed.');
      const item = json.data.item as Record<string, unknown>;
      setProducts((prev) => [{
        id: Number(item.id),
        name: String(item.name ?? ''),
        slug: String(item.slug ?? ''),
        tagline: item.tagline == null ? null : String(item.tagline),
        category: item.category == null ? null : String(item.category),
        development_status: String(item.development_status ?? 'in-development'),
        workflow_status: String(item.workflow_status ?? 'draft'),
        featured: Boolean(item.featured),
        updated_at: item.updated_at == null ? null : String(item.updated_at),
        health: { score: 0, missing: ['tagline','introduction','problem_statement','vision','architecture_summary','documentation_summary','seo_title','seo_description'] },
      }, ...prev]);
      setNewProduct({ name: '', slug: '', tagline: '', category: '', development_status: 'in-development', workflow_status: 'draft', featured: false });
      setMessage('Product created.');
      router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : 'Create failed.'); } finally { setBusy(null); }
  }

  async function saveProduct(p: Product) {
    setBusy(`product-${p.id}`); setMessage(''); setError('');
    try {
      const res = await zosMutate(`/api/zos/v1/products/${p.id}`, { method: 'PATCH', body: JSON.stringify({ name: p.name, slug: p.slug, tagline: p.tagline, category: p.category, development_status: p.development_status, workflow_status: p.workflow_status, featured: p.featured }) });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.error?.message || 'Save failed.');
      setMessage(`Saved product "${p.name}".`);
      router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : 'Save failed.'); } finally { setBusy(null); }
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

      <section className="border border-white/10 bg-[#09131d]/60 p-5 space-y-4 overflow-x-auto">
        <h2 className="font-heading text-xl text-ivory">Product portfolio &amp; health</h2>
        {canManage && (
          <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-6">
            <input value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} placeholder="Product name" className="bg-[#050b12] border border-white/10 px-2 py-2 text-sm text-ivory xl:col-span-2" />
            <input value={newProduct.slug} onChange={(e) => setNewProduct({ ...newProduct, slug: e.target.value })} placeholder="Slug (optional)" className="bg-[#050b12] border border-white/10 px-2 py-2 text-sm text-ivory" />
            <input value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })} placeholder="Category" className="bg-[#050b12] border border-white/10 px-2 py-2 text-sm text-ivory" />
            <select value={newProduct.workflow_status} onChange={(e) => setNewProduct({ ...newProduct, workflow_status: e.target.value })} className="bg-[#050b12] border border-white/10 px-2 py-2 text-sm text-ivory">
              {['draft','review','approved','published','archived'].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <button disabled={busy === 'product-create' || !newProduct.name.trim()} onClick={createProduct} className="inline-flex items-center justify-center gap-1 border border-gold/40 bg-gold/10 px-3 py-2 text-sm text-gold disabled:opacity-50">{busy === 'product-create' ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Add product</button>
            <input value={newProduct.tagline} onChange={(e) => setNewProduct({ ...newProduct, tagline: e.target.value })} placeholder="Tagline" className="bg-[#050b12] border border-white/10 px-2 py-2 text-sm text-ivory xl:col-span-3" />
            <select value={newProduct.development_status} onChange={(e) => setNewProduct({ ...newProduct, development_status: e.target.value })} className="bg-[#050b12] border border-white/10 px-2 py-2 text-sm text-ivory">
              {['concept','in-development','beta','launched','maintenance','deprecated'].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <label className="inline-flex items-center gap-2 text-sm text-muted px-2"><input type="checkbox" checked={newProduct.featured} onChange={(e) => setNewProduct({ ...newProduct, featured: e.target.checked })} /> Featured</label>
          </div>
        )}
        <table className="w-full text-sm min-w-[980px]">
          <thead><tr className="text-left text-muted border-b border-white/10"><th className="p-2">Product</th><th className="p-2">Category</th><th className="p-2">Dev status</th><th className="p-2">Workflow</th><th className="p-2">Featured</th><th className="p-2">Completeness</th><th className="p-2">Action</th></tr></thead>
          <tbody>
            {products.length === 0 && <tr><td colSpan={7} className="p-2 text-muted">No products found.</td></tr>}
            {products.map((p) => (
              <tr key={p.id} className="border-b border-white/5 align-top">
                <td className="p-2 text-ivory min-w-[220px]">
                  <input value={p.name} disabled={!canManage} onChange={(e) => setProducts((prev) => prev.map((x) => x.id===p.id ? {...x, name:e.target.value} : x))} className="w-full bg-transparent border-b border-white/10 text-ivory" />
                  <input value={p.slug} disabled={!canManage} onChange={(e) => setProducts((prev) => prev.map((x) => x.id===p.id ? {...x, slug:e.target.value} : x))} className="mt-1 w-full bg-transparent border-b border-white/5 text-xs text-muted" />
                  <div className="text-[10px] text-muted mt-1">Missing: {p.health.missing.length ? p.health.missing.join(', ') : 'Complete'}</div>
                </td>
                <td className="p-2"><input value={p.category ?? ''} disabled={!canManage} onChange={(e) => setProducts((prev) => prev.map((x) => x.id===p.id ? {...x, category:e.target.value} : x))} className="w-full bg-[#050b12] border border-white/10 px-2 py-1 text-xs text-ivory" /></td>
                <td className="p-2"><select value={p.development_status} disabled={!canManage} onChange={(e) => setProducts((prev) => prev.map((x) => x.id===p.id ? {...x, development_status:e.target.value} : x))} className="bg-[#050b12] border border-white/10 px-2 py-1 text-xs text-ivory">{['concept','in-development','beta','launched','maintenance','deprecated'].map((s)=><option key={s} value={s}>{s}</option>)}</select></td>
                <td className="p-2"><select value={p.workflow_status} disabled={!canManage} onChange={(e) => setProducts((prev) => prev.map((x) => x.id===p.id ? {...x, workflow_status:e.target.value} : x))} className="bg-[#050b12] border border-white/10 px-2 py-1 text-xs text-ivory">{['draft','review','approved','published','archived'].map((s)=><option key={s} value={s}>{s}</option>)}</select></td>
                <td className="p-2"><input type="checkbox" checked={p.featured} disabled={!canManage} onChange={(e) => setProducts((prev) => prev.map((x) => x.id===p.id ? {...x, featured:e.target.checked} : x))} /></td>
                <td className="p-2"><div className="flex items-center gap-2"><div className="h-1.5 w-24 bg-white/5"><div className={`h-1.5 ${p.health.score >= 75 ? 'bg-emerald-400/60' : p.health.score >= 40 ? 'bg-amber-400/60' : 'bg-red-400/60'}`} style={{ width: `${p.health.score}%` }} /></div><span className="text-xs text-muted">{p.health.score}%</span></div></td>
                <td className="p-2">{canManage && <button disabled={busy === `product-${p.id}`} onClick={() => saveProduct(p)} className="inline-flex items-center gap-1 border border-gold/30 px-2 py-1 text-[11px] text-gold disabled:opacity-50">{busy === `product-${p.id}` ? <Loader2 size={11} className="animate-spin" /> : <Save size={11} />} Save</button>}</td>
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
