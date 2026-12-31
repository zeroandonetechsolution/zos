'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Plus, Trash2, Loader2, FileText, Megaphone, ChevronDown, ChevronUp } from 'lucide-react';
import { zosMutate } from '@/lib/zos/client-fetch';

interface DocumentRow {
  id: number;
  title: string;
  category: string | null;
  classification: string;
  owner_department: string | null;
  summary: string | null;
  body_markdown: string | null;
  status: string;
  effective_date: string | null;
  updated_at: string | null;
  created_by_name: string | null;
}
interface AnnouncementRow {
  id: number;
  title: string;
  body_markdown: string | null;
  audience: string;
  status: string;
  publish_at: string | null;
  updated_at: string | null;
  created_by_name: string | null;
}
interface Profile {
  company_name: string;
  legal_name: string;
  slogan: string;
  contact_email: string;
  press_email: string;
  careers_email: string;
  headquarters_label: string;
}

const DOC_STATUSES = ['draft', 'review', 'approved', 'archived'];
const ANN_STATUSES = ['draft', 'review', 'published', 'archived'];
const AUDIENCES = ['all', 'directors', 'managers', 'employees'];
const CLASSIFICATIONS = ['internal', 'confidential', 'restricted', 'public'];

function fmt(value: string | null): string {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString();
}
function toLocal(value: string | null): string {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function CompanyConsole({
  profile,
  documents: initialDocs,
  announcements: initialAnns,
  canManage,
  userCount,
}: {
  profile: Profile;
  documents: DocumentRow[];
  announcements: AnnouncementRow[];
  canManage: boolean;
  userCount: number;
}) {
  const router = useRouter();
  const [docs, setDocs] = useState(initialDocs);
  const [anns, setAnns] = useState(initialAnns);
  const [openDoc, setOpenDoc] = useState<number | null>(null);
  const [openAnn, setOpenAnn] = useState<number | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [newDoc, setNewDoc] = useState({ title: '', category: '', classification: 'internal', owner_department: '', summary: '' });
  const [newAnn, setNewAnn] = useState({ title: '', audience: 'all', body_markdown: '' });

  function patchDoc(id: number, patch: Partial<DocumentRow>) {
    setDocs((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  }
  function patchAnn(id: number, patch: Partial<AnnouncementRow>) {
    setAnns((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  }

  async function send(url: string, method: string, body: unknown) {
    const res = await zosMutate(url, { method, body: JSON.stringify(body) });
    const json = await res.json().catch(() => null);
    if (!res.ok) throw new Error(json?.error?.message || 'Request failed.');
    return json;
  }

  async function createDoc() {
    setBusy('doc-create'); setMessage(''); setError('');
    try {
      const json = await send('/api/zos/v1/company/documents', 'POST', newDoc);
      const item = json.data.item;
      setDocs((prev) => [{
        id: Number(item.id), title: String(item.title), category: item.category ?? null, classification: String(item.classification),
        owner_department: item.owner_department ?? null, summary: item.summary ?? null, body_markdown: item.body_markdown ?? null,
        status: String(item.status), effective_date: item.effective_date ? String(item.effective_date) : null,
        updated_at: item.updated_at ? String(item.updated_at) : null, created_by_name: null,
      }, ...prev]);
      setNewDoc({ title: '', category: '', classification: 'internal', owner_department: '', summary: '' });
      setMessage('Document created.');
      router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : 'Create failed.'); } finally { setBusy(null); }
  }

  async function saveDoc(doc: DocumentRow) {
    setBusy(`doc-${doc.id}`); setMessage(''); setError('');
    try {
      await send('/api/zos/v1/company/documents', 'PATCH', {
        id: doc.id, title: doc.title, category: doc.category, classification: doc.classification,
        owner_department: doc.owner_department, summary: doc.summary, body_markdown: doc.body_markdown, status: doc.status,
      });
      setMessage(`Saved document "${doc.title}".`);
      router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : 'Save failed.'); } finally { setBusy(null); }
  }

  async function removeDoc(doc: DocumentRow) {
    if (!window.confirm(`Delete document "${doc.title}"?`)) return;
    setBusy(`doc-${doc.id}`); setMessage(''); setError('');
    try {
      await send('/api/zos/v1/company/documents', 'DELETE', { id: doc.id });
      setDocs((prev) => prev.filter((d) => d.id !== doc.id));
      setMessage('Document deleted.');
      router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : 'Delete failed.'); } finally { setBusy(null); }
  }

  async function createAnn() {
    setBusy('ann-create'); setMessage(''); setError('');
    try {
      const json = await send('/api/zos/v1/company/announcements', 'POST', newAnn);
      const item = json.data.item;
      setAnns((prev) => [{
        id: Number(item.id), title: String(item.title), body_markdown: item.body_markdown ?? null, audience: String(item.audience),
        status: String(item.status), publish_at: item.publish_at ? String(item.publish_at) : null,
        updated_at: item.updated_at ? String(item.updated_at) : null, created_by_name: null,
      }, ...prev]);
      setNewAnn({ title: '', audience: 'all', body_markdown: '' });
      setMessage('Announcement created.');
      router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : 'Create failed.'); } finally { setBusy(null); }
  }

  async function saveAnn(ann: AnnouncementRow) {
    setBusy(`ann-${ann.id}`); setMessage(''); setError('');
    try {
      await send('/api/zos/v1/company/announcements', 'PATCH', {
        id: ann.id, title: ann.title, body_markdown: ann.body_markdown, audience: ann.audience, status: ann.status,
        publish_at: ann.publish_at || null,
      });
      setMessage(`Saved announcement "${ann.title}".`);
      router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : 'Save failed.'); } finally { setBusy(null); }
  }

  async function removeAnn(ann: AnnouncementRow) {
    if (!window.confirm(`Delete announcement "${ann.title}"?`)) return;
    setBusy(`ann-${ann.id}`); setMessage(''); setError('');
    try {
      await send('/api/zos/v1/company/announcements', 'DELETE', { id: ann.id });
      setAnns((prev) => prev.filter((a) => a.id !== ann.id));
      setMessage('Announcement deleted.');
      router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : 'Delete failed.'); } finally { setBusy(null); }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] tracking-[0.28em] uppercase text-gold/75">ZOS Studio Directorate</p>
        <h1 className="font-heading text-3xl mt-2 text-ivory">Company Office</h1>
        <p className="text-sm text-muted mt-2">Company profile, internal documents and announcements owned by ZOS.</p>
      </div>

      {message && <p className="text-sm text-emerald-300 border border-emerald-500/30 bg-emerald-500/5 px-4 py-3">{message}</p>}
      {error && <p className="text-sm text-red-300 border border-red-500/30 bg-red-500/5 px-4 py-3">{error}</p>}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Stat label="Company" value={profile.company_name || '—'} note={profile.legal_name || 'Legal name not set'} />
        <Stat label="User accounts" value={String(userCount)} note="Unified ZOS identity" />
        <Stat label="Documents" value={String(docs.length)} note={`${docs.filter((d) => d.status === 'approved').length} approved`} />
        <Stat label="Announcements" value={String(anns.length)} note={`${anns.filter((a) => a.status === 'published').length} published`} />
      </div>

      <section className="border border-white/10 bg-[#09131d]/60 p-5">
        <h2 className="font-heading text-xl text-ivory">Company profile</h2>
        <div className="mt-4 grid gap-3 text-sm md:grid-cols-2 xl:grid-cols-3">
          <Row label="Slogan" value={profile.slogan || '—'} />
          <Row label="Contact" value={profile.contact_email || '—'} />
          <Row label="Press" value={profile.press_email || '—'} />
          <Row label="Careers" value={profile.careers_email || '—'} />
          <Row label="Company Identity" value={profile.headquarters_label || '—'} />
        </div>
      </section>

      <section className="border border-white/10 bg-[#09131d]/60 p-5 space-y-4">
        <h2 className="font-heading text-xl text-ivory flex items-center gap-2"><FileText size={16} className="text-gold/80" /> Internal documents</h2>
        {canManage && (
          <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-6">
            <input value={newDoc.title} onChange={(e) => setNewDoc({ ...newDoc, title: e.target.value })} placeholder="Document title" className="bg-[#050b12] border border-white/10 px-3 py-2 text-sm text-ivory xl:col-span-2" />
            <input value={newDoc.category} onChange={(e) => setNewDoc({ ...newDoc, category: e.target.value })} placeholder="Category" className="bg-[#050b12] border border-white/10 px-3 py-2 text-sm text-ivory" />
            <select value={newDoc.classification} onChange={(e) => setNewDoc({ ...newDoc, classification: e.target.value })} className="bg-[#050b12] border border-white/10 px-3 py-2 text-sm text-ivory">{CLASSIFICATIONS.map((c) => <option key={c} value={c}>{c}</option>)}</select>
            <input value={newDoc.owner_department} onChange={(e) => setNewDoc({ ...newDoc, owner_department: e.target.value })} placeholder="Owner department" className="bg-[#050b12] border border-white/10 px-3 py-2 text-sm text-ivory" />
            <button disabled={busy === 'doc-create'} onClick={createDoc} className="inline-flex items-center justify-center gap-2 border border-gold/40 bg-gold/10 px-3 py-2 text-sm text-gold disabled:opacity-50">{busy === 'doc-create' ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Add</button>
          </div>
        )}
        <div className="space-y-2">
          {docs.length === 0 && <p className="text-sm text-muted">No internal documents yet.</p>}
          {docs.map((doc) => (
            <div key={doc.id} className="border border-white/10 p-3 space-y-2">
              <div className="grid gap-2 md:grid-cols-[1.6fr_0.8fr_0.9fr_0.9fr_auto] md:items-center">
                <input value={doc.title} onChange={(e) => patchDoc(doc.id, { title: e.target.value })} disabled={!canManage} className="bg-[#050b12] border border-white/10 px-2 py-1.5 text-sm text-ivory" />
                <select value={doc.status} onChange={(e) => patchDoc(doc.id, { status: e.target.value })} disabled={!canManage} className="bg-[#050b12] border border-white/10 px-2 py-1.5 text-xs text-ivory">{DOC_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select>
                <select value={doc.classification} onChange={(e) => patchDoc(doc.id, { classification: e.target.value })} disabled={!canManage} className="bg-[#050b12] border border-white/10 px-2 py-1.5 text-xs text-ivory">{CLASSIFICATIONS.map((c) => <option key={c} value={c}>{c}</option>)}</select>
                <input value={doc.owner_department ?? ''} onChange={(e) => patchDoc(doc.id, { owner_department: e.target.value })} disabled={!canManage} placeholder="Owner" className="bg-[#050b12] border border-white/10 px-2 py-1.5 text-xs text-ivory" />
                <div className="flex gap-1">
                  <button onClick={() => setOpenDoc(openDoc === doc.id ? null : doc.id)} className="border border-white/15 px-2 py-1 text-[11px] text-muted">{openDoc === doc.id ? <ChevronUp size={12} /> : <ChevronDown size={12} />}</button>
                  {canManage && <button disabled={busy === `doc-${doc.id}`} onClick={() => saveDoc(doc)} className="inline-flex items-center gap-1 border border-gold/30 px-2 py-1 text-[11px] text-gold disabled:opacity-50">{busy === `doc-${doc.id}` ? <Loader2 size={11} className="animate-spin" /> : <Save size={11} />} Save</button>}
                  {canManage && <button disabled={busy === `doc-${doc.id}`} onClick={() => removeDoc(doc)} className="border border-red-500/30 px-2 py-1 text-[11px] text-red-300"><Trash2 size={11} /></button>}
                </div>
              </div>
              <div className="text-[10px] text-muted">Updated {fmt(doc.updated_at)} · {doc.created_by_name || 'system'}</div>
              {openDoc === doc.id && (
                <div className="grid gap-2">
                  <input value={doc.category ?? ''} onChange={(e) => patchDoc(doc.id, { category: e.target.value })} disabled={!canManage} placeholder="Category" className="bg-[#050b12] border border-white/10 px-2 py-1.5 text-xs text-ivory" />
                  <input value={doc.summary ?? ''} onChange={(e) => patchDoc(doc.id, { summary: e.target.value })} disabled={!canManage} placeholder="Summary" className="bg-[#050b12] border border-white/10 px-2 py-1.5 text-xs text-ivory" />
                  <textarea value={doc.body_markdown ?? ''} onChange={(e) => patchDoc(doc.id, { body_markdown: e.target.value })} disabled={!canManage} rows={8} placeholder="Document body (markdown)" className="bg-[#050b12] border border-white/10 px-2 py-1.5 text-xs text-ivory font-mono" />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="border border-white/10 bg-[#09131d]/60 p-5 space-y-4">
        <h2 className="font-heading text-xl text-ivory flex items-center gap-2"><Megaphone size={16} className="text-gold/80" /> Company announcements</h2>
        {canManage && (
          <div className="grid gap-2 md:grid-cols-[1.6fr_0.8fr_2fr_auto]">
            <input value={newAnn.title} onChange={(e) => setNewAnn({ ...newAnn, title: e.target.value })} placeholder="Announcement title" className="bg-[#050b12] border border-white/10 px-3 py-2 text-sm text-ivory" />
            <select value={newAnn.audience} onChange={(e) => setNewAnn({ ...newAnn, audience: e.target.value })} className="bg-[#050b12] border border-white/10 px-3 py-2 text-sm text-ivory">{AUDIENCES.map((a) => <option key={a} value={a}>{a}</option>)}</select>
            <input value={newAnn.body_markdown} onChange={(e) => setNewAnn({ ...newAnn, body_markdown: e.target.value })} placeholder="Short announcement body" className="bg-[#050b12] border border-white/10 px-3 py-2 text-sm text-ivory" />
            <button disabled={busy === 'ann-create'} onClick={createAnn} className="inline-flex items-center justify-center gap-2 border border-gold/40 bg-gold/10 px-3 py-2 text-sm text-gold disabled:opacity-50">{busy === 'ann-create' ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Add</button>
          </div>
        )}
        <div className="space-y-2">
          {anns.length === 0 && <p className="text-sm text-muted">No announcements yet.</p>}
          {anns.map((ann) => (
            <div key={ann.id} className="border border-white/10 p-3 space-y-2">
              <div className="grid gap-2 md:grid-cols-[1.8fr_0.7fr_0.8fr_1.1fr_auto] md:items-center">
                <input value={ann.title} onChange={(e) => patchAnn(ann.id, { title: e.target.value })} disabled={!canManage} className="bg-[#050b12] border border-white/10 px-2 py-1.5 text-sm text-ivory" />
                <select value={ann.audience} onChange={(e) => patchAnn(ann.id, { audience: e.target.value })} disabled={!canManage} className="bg-[#050b12] border border-white/10 px-2 py-1.5 text-xs text-ivory">{AUDIENCES.map((a) => <option key={a} value={a}>{a}</option>)}</select>
                <select value={ann.status} onChange={(e) => patchAnn(ann.id, { status: e.target.value })} disabled={!canManage} className="bg-[#050b12] border border-white/10 px-2 py-1.5 text-xs text-ivory">{ANN_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select>
                <input type="datetime-local" value={toLocal(ann.publish_at)} onChange={(e) => patchAnn(ann.id, { publish_at: e.target.value ? new Date(e.target.value).toISOString() : null })} disabled={!canManage} className="bg-[#050b12] border border-white/10 px-2 py-1.5 text-xs text-ivory" />
                <div className="flex gap-1">
                  <button onClick={() => setOpenAnn(openAnn === ann.id ? null : ann.id)} className="border border-white/15 px-2 py-1 text-[11px] text-muted">{openAnn === ann.id ? <ChevronUp size={12} /> : <ChevronDown size={12} />}</button>
                  {canManage && <button disabled={busy === `ann-${ann.id}`} onClick={() => saveAnn(ann)} className="inline-flex items-center gap-1 border border-gold/30 px-2 py-1 text-[11px] text-gold disabled:opacity-50">{busy === `ann-${ann.id}` ? <Loader2 size={11} className="animate-spin" /> : <Save size={11} />} Save</button>}
                  {canManage && <button disabled={busy === `ann-${ann.id}`} onClick={() => removeAnn(ann)} className="border border-red-500/30 px-2 py-1 text-[11px] text-red-300"><Trash2 size={11} /></button>}
                </div>
              </div>
              <div className="text-[10px] text-muted">Updated {fmt(ann.updated_at)} · {ann.created_by_name || 'system'}</div>
              {openAnn === ann.id && (
                <textarea value={ann.body_markdown ?? ''} onChange={(e) => patchAnn(ann.id, { body_markdown: e.target.value })} disabled={!canManage} rows={6} placeholder="Announcement body (markdown)" className="w-full bg-[#050b12] border border-white/10 px-2 py-1.5 text-xs text-ivory font-mono" />
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  return <div className="border border-white/10 bg-[#09131d]/70 p-5"><div className="text-xs tracking-[0.14em] uppercase text-muted">{label}</div><div className="mt-3 text-xl text-ivory font-heading break-words">{value}</div><div className="mt-2 text-xs text-muted leading-5">{note}</div></div>;
}
function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between gap-4 border-b border-white/6 pb-2"><span className="text-muted">{label}</span><span className="text-ivory text-right">{value}</span></div>;
}
