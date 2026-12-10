'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Save, Trash2, Users, Building2, Network, History, ChevronRight, ChevronDown } from 'lucide-react';
import { zosMutate } from '@/lib/zos/client-fetch';

type Dept = { id:number; name:string; code:string|null; description:string|null; parent_id:number|null; parent_name:string|null; lead_user_id:number|null; lead_name:string|null; status:string };
type Assignment = { id:number; user_id:number; user_name:string; user_email:string; user_role:string; department_id:number|null; department_name:string|null; title:string|null; role_scope:string|null; is_primary:boolean; status:string; notes:string|null };
type DirectoryUser = { id:number; full_name:string; email:string; role:string; account_status:string; profile_department:string|null; assigned_department:string|null; assignment_title:string|null; is_primary:boolean; mfa_enabled:boolean };

const DEPT_STATUSES = ['active','archived'];
const ASSIGNMENT_STATUSES = ['active','archived'];

export function CompanyOrgConsole({ departments: initialDepts, assignments: initialAssignments, directory: initialDirectory, canManage, totals }: { departments: Dept[]; assignments: Assignment[]; directory: DirectoryUser[]; canManage: boolean; totals?: { departments:number; assignments:number; directory:number } }) {
  const router = useRouter();
  const [departments, setDepartments] = useState(initialDepts);
  const [assignments, setAssignments] = useState(initialAssignments);
  const [directory] = useState(initialDirectory);
  const [deptQ, setDeptQ] = useState('');
  const [assignQ, setAssignQ] = useState('');
  const [dirQ, setDirQ] = useState('');
  const [history, setHistory] = useState<Array<Record<string, unknown>>>([]);
  const [historyBusy, setHistoryBusy] = useState(false);
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});

  const users = directory;
  const filteredDepts = departments.filter((d)=> !deptQ || `${d.name} ${d.code||''} ${d.parent_name||''} ${d.lead_name||''}`.toLowerCase().includes(deptQ.toLowerCase()));
  const filteredAssignments = assignments.filter((a)=> !assignQ || `${a.user_name} ${a.user_email} ${a.department_name||''} ${a.title||''}`.toLowerCase().includes(assignQ.toLowerCase()));
  const filteredDirectory = directory.filter((u)=> !dirQ || `${u.full_name} ${u.email} ${u.role} ${u.assigned_department||''} ${u.assignment_title||''}`.toLowerCase().includes(dirQ.toLowerCase()));

  const roots = useMemo(() => {
    const byParent = new Map<number | null, Dept[]>();
    for (const d of filteredDepts) {
      const key = d.parent_id && filteredDepts.some((x) => x.id === d.parent_id) ? d.parent_id : null;
      const arr = byParent.get(key) || [];
      arr.push(d);
      byParent.set(key, arr);
    }
    return byParent;
  }, [filteredDepts]);
  const [busy, setBusy] = useState<string|null>(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [deptDraft, setDeptDraft] = useState({ name:'', code:'', description:'', parent_id:'', lead_user_id:'', status:'active' });
  const [assignDraft, setAssignDraft] = useState({ user_id:'', department_id:'', title:'', role_scope:'', is_primary:false, status:'active', notes:'' });

  async function mutate(url: string, method: string, body?: unknown, ok?: string) {
    setBusy(`${method}:${url}`); setErr(''); setMsg('');
    try {
      const res = await zosMutate(url, { method, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.error?.message || 'Request failed.');
      if (ok) setMsg(ok);
      router.refresh();
      return json;
    } catch (e) { setErr(e instanceof Error ? e.message : 'Request failed.'); return null; }
    finally { setBusy(null); }
  }

  async function createDept(e: React.FormEvent) {
    e.preventDefault();
    const json = await mutate('/api/zos/v1/company/departments', 'POST', {
      name: deptDraft.name, code: deptDraft.code || null, description: deptDraft.description || null,
      parent_id: deptDraft.parent_id ? Number(deptDraft.parent_id) : null,
      lead_user_id: deptDraft.lead_user_id ? Number(deptDraft.lead_user_id) : null,
      status: deptDraft.status,
    }, 'Department created.');
    if (json?.data?.item) { setDepartments((p) => [json.data.item as Dept, ...p]); setDeptDraft({ name:'', code:'', description:'', parent_id:'', lead_user_id:'', status:'active' }); }
  }
  async function saveDept(d: Dept) {
    await mutate('/api/zos/v1/company/departments', 'PATCH', { id:d.id, name:d.name, code:d.code, description:d.description, parent_id:d.parent_id, lead_user_id:d.lead_user_id, status:d.status }, 'Department saved.');
  }
  async function archiveDept(id:number) {
    if (!confirm('Archive this department?')) return;
    const json = await mutate(`/api/zos/v1/company/departments?id=${id}`, 'DELETE', undefined, 'Department archived.');
    if (json) setDepartments((p)=>p.map((x)=>x.id===id?{...x,status:'archived'}:x));
  }
  async function createAssignment(e: React.FormEvent) {
    e.preventDefault();
    const json = await mutate('/api/zos/v1/company/assignments', 'POST', {
      user_id: Number(assignDraft.user_id),
      department_id: assignDraft.department_id ? Number(assignDraft.department_id) : null,
      title: assignDraft.title || null, role_scope: assignDraft.role_scope || null,
      is_primary: assignDraft.is_primary, status: assignDraft.status, notes: assignDraft.notes || null,
    }, 'Assignment created.');
    if (json?.data?.item) { setAssignments((p)=>[json.data.item as Assignment, ...p]); setAssignDraft({ user_id:'', department_id:'', title:'', role_scope:'', is_primary:false, status:'active', notes:'' }); }
  }
  async function saveAssignment(a: Assignment) {
    await mutate('/api/zos/v1/company/assignments', 'PATCH', { id:a.id, user_id:a.user_id, department_id:a.department_id, title:a.title, role_scope:a.role_scope, is_primary:a.is_primary, status:a.status, notes:a.notes }, 'Assignment saved.');
  }
  async function removeAssignment(id:number) {
    if (!confirm('Delete this assignment?')) return;
    const json = await mutate(`/api/zos/v1/company/assignments?id=${id}`, 'DELETE', undefined, 'Assignment deleted.');
    if (json) setAssignments((p)=>p.filter((x)=>x.id!==id));
  }

  async function loadHistory() {
    setHistoryBusy(true); setErr('');
    try {
      const res = await fetch('/api/zos/v1/company/history?limit=30', { credentials: 'include' });
      const json = await res.json().catch(()=>null);
      if (!res.ok) throw new Error(json?.error?.message || 'Failed to load history.');
      setHistory((json?.data?.items as Array<Record<string, unknown>>) || []);
    } catch (e) { setErr(e instanceof Error ? e.message : 'Failed to load history.'); }
    finally { setHistoryBusy(false); }
  }

  function renderDeptNode(d: Dept, depth = 0): React.ReactNode {
    const children = roots.get(d.id) || [];
    const isOpen = expanded[d.id] ?? depth < 1;
    const people = filteredAssignments.filter(a=>a.department_id===d.id && a.status==='active');
    return (
      <div key={d.id} className="border border-white/8 bg-black/10">
        <button type="button" onClick={()=>setExpanded(p=>({...p,[d.id]:!isOpen}))} className="w-full text-left px-3 py-2 flex items-center gap-2 hover:bg-white/[0.02]">
          {children.length ? (isOpen ? <ChevronDown size={14} className="text-muted"/> : <ChevronRight size={14} className="text-muted"/>) : <span className="w-[14px]" />}
          <span className="text-ivory text-sm">{d.name}</span>
          <span className="text-xs text-muted">{d.code || '—'}</span>
          <span className="text-xs text-muted ml-auto">{d.lead_name ? `Lead: ${d.lead_name}` : 'No lead'}</span>
        </button>
        {isOpen && (
          <div className="px-4 pb-3 space-y-2">
            <div className="text-xs text-muted">{people.length ? people.map(p=>`${p.user_name}${p.title ? ` (${p.title})` : ''}`).join(', ') : 'No active assignments'}</div>
            {children.length > 0 && <div className="space-y-2 pl-3 border-l border-white/10">{children.map(c=>renderDeptNode(c, depth+1))}</div>}
          </div>
        )}
      </div>
    );
  }


  return (
    <div className="space-y-6">
      {msg && <div className="text-xs text-green-400/90 border border-green-400/20 bg-green-400/5 px-3 py-2">{msg}</div>}
      {err && <div className="text-xs text-red-300 border border-red-400/20 bg-red-400/5 px-3 py-2">{err}</div>}

      <section className="border border-white/10 bg-[#09131d]/60 p-5 space-y-4">
        <div className="flex items-center justify-between gap-4 flex-wrap"><h2 className="font-heading text-xl text-ivory flex items-center gap-2"><Building2 size={16} className="text-gold/80" /> Departments</h2><div className="text-xs text-muted">{totals?.departments ?? departments.length} total</div></div>
        <input value={deptQ} onChange={e=>setDeptQ(e.target.value)} placeholder="Filter departments..." className={inputCls + ' max-w-sm'} />
        <div className="space-y-2">
          <div className="text-[11px] tracking-[0.14em] uppercase text-muted">Organization hierarchy</div>
          {(roots.get(null) || []).length ? <div className="space-y-2">{(roots.get(null) || []).map(d=>renderDeptNode(d,0))}</div> : <div className="text-sm text-muted">No departments to display.</div>}
        </div>
        {canManage && (
          <form onSubmit={createDept} className="grid gap-3 md:grid-cols-3 xl:grid-cols-6 items-end">
            <Field label="Name"><input required value={deptDraft.name} onChange={e=>setDeptDraft(d=>({...d,name:e.target.value}))} className={inputCls} /></Field>
            <Field label="Code"><input value={deptDraft.code} onChange={e=>setDeptDraft(d=>({...d,code:e.target.value}))} className={inputCls} placeholder="e.g. ENG" /></Field>
            <Field label="Parent"><select value={deptDraft.parent_id} onChange={e=>setDeptDraft(d=>({...d,parent_id:e.target.value}))} className={inputCls}><option value="">None</option>{departments.filter(d=>d.status==='active').map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select></Field>
            <Field label="Lead"><select value={deptDraft.lead_user_id} onChange={e=>setDeptDraft(d=>({...d,lead_user_id:e.target.value}))} className={inputCls}><option value="">Unassigned</option>{users.map(u=><option key={u.id} value={u.id}>{u.full_name}</option>)}</select></Field>
            <Field label="Status"><select value={deptDraft.status} onChange={e=>setDeptDraft(d=>({...d,status:e.target.value}))} className={inputCls}>{DEPT_STATUSES.map(s=><option key={s} value={s}>{s}</option>)}</select></Field>
            <button type="submit" disabled={busy!==null} className="inline-flex items-center justify-center gap-2 bg-gold/85 text-[#071018] px-4 py-2 text-sm font-semibold disabled:opacity-50"><Plus size={14}/>Create</button>
            <div className="md:col-span-3 xl:col-span-6"><Field label="Description"><input value={deptDraft.description} onChange={e=>setDeptDraft(d=>({...d,description:e.target.value}))} className={inputCls} placeholder="Department purpose / responsibilities" /></Field></div>
          </form>
        )}
        <div className="overflow-auto">
          <table className="w-full text-sm min-w-[900px]">
            <thead><tr className="text-left text-xs uppercase tracking-wider text-muted border-b border-white/10"><th className="py-2 pr-2">Name</th><th className="py-2 pr-2">Code</th><th className="py-2 pr-2">Parent</th><th className="py-2 pr-2">Lead</th><th className="py-2 pr-2">Status</th><th className="py-2">Actions</th></tr></thead>
            <tbody>
              {filteredDepts.map((d) => {
                const i = departments.findIndex((x) => x.id === d.id);
                return (
                <tr key={d.id} className="border-b border-white/5 align-top">
                  <td className="py-2 pr-2"><input value={d.name} disabled={!canManage} onChange={e=>setDepartments(p=>p.map((x,ix)=>ix===i?{...x,name:e.target.value}:x))} className={inputCls} /></td>
                  <td className="py-2 pr-2"><input value={d.code||''} disabled={!canManage} onChange={e=>setDepartments(p=>p.map((x,ix)=>ix===i?{...x,code:e.target.value}:x))} className={inputCls} /></td>
                  <td className="py-2 pr-2"><select value={d.parent_id??''} disabled={!canManage} onChange={e=>setDepartments(p=>p.map((x,ix)=>ix===i?{...x,parent_id:e.target.value?Number(e.target.value):null}:x))} className={inputCls}><option value="">None</option>{departments.filter(x=>x.id!==d.id).map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></td>
                  <td className="py-2 pr-2"><select value={d.lead_user_id??''} disabled={!canManage} onChange={e=>setDepartments(p=>p.map((x,ix)=>ix===i?{...x,lead_user_id:e.target.value?Number(e.target.value):null}:x))} className={inputCls}><option value="">Unassigned</option>{users.map(u=><option key={u.id} value={u.id}>{u.full_name}</option>)}</select></td>
                  <td className="py-2 pr-2"><select value={d.status} disabled={!canManage} onChange={e=>setDepartments(p=>p.map((x,ix)=>ix===i?{...x,status:e.target.value}:x))} className={inputCls}>{DEPT_STATUSES.map(s=><option key={s} value={s}>{s}</option>)}</select></td>
                  <td className="py-2">{canManage && <div className="flex gap-2"><button onClick={()=>saveDept(d)} disabled={busy!==null} className="text-gold/85 hover:text-gold disabled:opacity-50"><Save size={14}/></button><button onClick={()=>archiveDept(d.id)} disabled={busy!==null} className="text-red-300/80 hover:text-red-300 disabled:opacity-50"><Trash2 size={14}/></button></div>}</td>
                </tr>
                );
              })}
              {filteredDepts.length===0 && <tr><td colSpan={6} className="py-4 text-muted">No departments found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="border border-white/10 bg-[#09131d]/60 p-5 space-y-4">
        <div className="flex items-center justify-between gap-4 flex-wrap"><h2 className="font-heading text-xl text-ivory flex items-center gap-2"><Network size={16} className="text-gold/80" /> Org assignments</h2><div className="text-xs text-muted">{totals?.assignments ?? assignments.length} total</div></div>
        <p className="text-xs text-muted">Assign users to departments, titles, and responsibility scope. Primary assignment is used as the directory department.</p>
        <input value={assignQ} onChange={e=>setAssignQ(e.target.value)} placeholder="Filter assignments..." className={inputCls + ' max-w-sm'} />
        {canManage && (
          <form onSubmit={createAssignment} className="grid gap-3 md:grid-cols-3 xl:grid-cols-6 items-end">
            <Field label="User"><select required value={assignDraft.user_id} onChange={e=>setAssignDraft(d=>({...d,user_id:e.target.value}))} className={inputCls}><option value="">Select user</option>{users.map(u=><option key={u.id} value={u.id}>{u.full_name} ({u.role})</option>)}</select></Field>
            <Field label="Department"><select value={assignDraft.department_id} onChange={e=>setAssignDraft(d=>({...d,department_id:e.target.value}))} className={inputCls}><option value="">None</option>{departments.filter(d=>d.status==='active').map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select></Field>
            <Field label="Title"><input value={assignDraft.title} onChange={e=>setAssignDraft(d=>({...d,title:e.target.value}))} className={inputCls} placeholder="Title / responsibility" /></Field>
            <Field label="Role scope"><input value={assignDraft.role_scope} onChange={e=>setAssignDraft(d=>({...d,role_scope:e.target.value}))} className={inputCls} placeholder="e.g. Director, Manager" /></Field>
            <Field label="Status"><select value={assignDraft.status} onChange={e=>setAssignDraft(d=>({...d,status:e.target.value}))} className={inputCls}>{ASSIGNMENT_STATUSES.map(s=><option key={s} value={s}>{s}</option>)}</select></Field>
            <label className="flex items-center gap-2 text-sm text-muted pb-2"><input type="checkbox" checked={assignDraft.is_primary} onChange={e=>setAssignDraft(d=>({...d,is_primary:e.target.checked}))} /> Primary</label>
            <div className="md:col-span-2 xl:col-span-5"><Field label="Notes"><input value={assignDraft.notes} onChange={e=>setAssignDraft(d=>({...d,notes:e.target.value}))} className={inputCls} /></Field></div>
            <button type="submit" disabled={busy!==null || !assignDraft.user_id} className="inline-flex items-center justify-center gap-2 bg-gold/85 text-[#071018] px-4 py-2 text-sm font-semibold disabled:opacity-50"><Plus size={14}/>Assign</button>
          </form>
        )}
        <div className="overflow-auto">
          <table className="w-full text-sm min-w-[1000px]">
            <thead><tr className="text-left text-xs uppercase tracking-wider text-muted border-b border-white/10"><th className="py-2 pr-2">User</th><th className="py-2 pr-2">Department</th><th className="py-2 pr-2">Title</th><th className="py-2 pr-2">Scope</th><th className="py-2 pr-2">Primary</th><th className="py-2 pr-2">Status</th><th className="py-2">Actions</th></tr></thead>
            <tbody>
              {filteredAssignments.map((a) => {
                const i = assignments.findIndex((x) => x.id === a.id);
                return (
                <tr key={a.id} className="border-b border-white/5 align-top">
                  <td className="py-2 pr-2 text-ivory"><div>{a.user_name}</div><div className="text-xs text-muted">{a.user_email}</div></td>
                  <td className="py-2 pr-2"><select value={a.department_id??''} disabled={!canManage} onChange={e=>setAssignments(p=>p.map((x,ix)=>ix===i?{...x,department_id:e.target.value?Number(e.target.value):null}:x))} className={inputCls}><option value="">None</option>{departments.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select></td>
                  <td className="py-2 pr-2"><input value={a.title||''} disabled={!canManage} onChange={e=>setAssignments(p=>p.map((x,ix)=>ix===i?{...x,title:e.target.value}:x))} className={inputCls} /></td>
                  <td className="py-2 pr-2"><input value={a.role_scope||''} disabled={!canManage} onChange={e=>setAssignments(p=>p.map((x,ix)=>ix===i?{...x,role_scope:e.target.value}:x))} className={inputCls} /></td>
                  <td className="py-2 pr-2"><input type="checkbox" checked={a.is_primary} disabled={!canManage} onChange={e=>setAssignments(p=>p.map((x,ix)=>ix===i?{...x,is_primary:e.target.checked}:x))} /></td>
                  <td className="py-2 pr-2"><select value={a.status} disabled={!canManage} onChange={e=>setAssignments(p=>p.map((x,ix)=>ix===i?{...x,status:e.target.value}:x))} className={inputCls}>{ASSIGNMENT_STATUSES.map(s=><option key={s} value={s}>{s}</option>)}</select></td>
                  <td className="py-2">{canManage && <div className="flex gap-2"><button onClick={()=>saveAssignment(a)} disabled={busy!==null} className="text-gold/85 hover:text-gold disabled:opacity-50"><Save size={14}/></button><button onClick={()=>removeAssignment(a.id)} disabled={busy!==null} className="text-red-300/80 hover:text-red-300 disabled:opacity-50"><Trash2 size={14}/></button></div>}</td>
                </tr>
                );
              })}
              {filteredAssignments.length===0 && <tr><td colSpan={7} className="py-4 text-muted">No assignments found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="border border-white/10 bg-[#09131d]/60 p-5 space-y-4">
        <div className="flex items-center justify-between gap-4 flex-wrap"><h2 className="font-heading text-xl text-ivory flex items-center gap-2"><History size={16} className="text-gold/80" /> Change history</h2><button onClick={loadHistory} disabled={historyBusy} className="text-xs border border-white/10 px-3 py-1.5 text-muted hover:text-ivory disabled:opacity-50">{historyBusy ? 'Loading...' : 'Load recent changes'}</button></div>
        <p className="text-xs text-muted">Real audit records for departments and assignments (server-side permission enforced).</p>
        <div className="space-y-2 max-h-72 overflow-auto">
          {history.length === 0 ? <div className="text-sm text-muted">No history loaded.</div> : history.map((h) => (
            <div key={String(h.id)} className="border-b border-white/6 pb-2">
              <div className="text-sm text-ivory">{String(h.action || 'event')} <span className="text-xs text-muted">({String(h.resource_type || '')}{h.resource_id ? ` #${String(h.resource_id)}` : ''})</span></div>
              <div className="text-xs text-muted">{String(h.actor_email || 'system')} · {h.created_at ? new Date(String(h.created_at)).toLocaleString() : ''}</div>
              {h.summary ? <div className="text-xs text-muted mt-1">{String(h.summary)}</div> : null}
            </div>
          ))}
        </div>
      </section>

      <section className="border border-white/10 bg-[#09131d]/60 p-5 space-y-4">
        <div className="flex items-center justify-between gap-4 flex-wrap"><h2 className="font-heading text-xl text-ivory flex items-center gap-2"><Users size={16} className="text-gold/80" /> People directory</h2><div className="text-xs text-muted">{totals?.directory ?? directory.length} total</div></div>
        <p className="text-xs text-muted">Real user records from ZOS identity. Assignments above define department/title context.</p>
        <input value={dirQ} onChange={e=>setDirQ(e.target.value)} placeholder="Filter people..." className={inputCls + ' max-w-sm'} />
        <div className="overflow-auto">
          <table className="w-full text-sm min-w-[900px]">
            <thead><tr className="text-left text-xs uppercase tracking-wider text-muted border-b border-white/10"><th className="py-2 pr-2">Name</th><th className="py-2 pr-2">Email</th><th className="py-2 pr-2">Role</th><th className="py-2 pr-2">Status</th><th className="py-2 pr-2">Department</th><th className="py-2 pr-2">Title</th><th className="py-2">MFA</th></tr></thead>
            <tbody>
              {filteredDirectory.map((u)=> (
                <tr key={u.id} className="border-b border-white/5">
                  <td className="py-2 pr-2 text-ivory">{u.full_name}</td>
                  <td className="py-2 pr-2 text-muted">{u.email}</td>
                  <td className="py-2 pr-2 text-muted">{u.role}</td>
                  <td className="py-2 pr-2"><span className="text-xs border border-white/10 px-2 py-0.5 text-muted">{u.account_status}</span></td>
                  <td className="py-2 pr-2 text-muted">{u.assigned_department || u.profile_department || '—'}</td>
                  <td className="py-2 pr-2 text-muted">{u.assignment_title || '—'}</td>
                  <td className="py-2 text-muted">{u.mfa_enabled ? 'Enabled' : 'Off'}</td>
                </tr>
              ))}
              {filteredDirectory.length===0 && <tr><td colSpan={7} className="py-4 text-muted">No users found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

const inputCls = 'w-full bg-[#08121b] border border-white/10 px-3 py-2 text-sm text-ivory outline-none focus:border-gold/40 disabled:opacity-60';
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="block text-[11px] tracking-[0.14em] uppercase text-muted mb-1">{label}</span>{children}</label>;
}
