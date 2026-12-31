'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Loader2, Settings2, Globe2, ShieldCheck } from 'lucide-react';
import { zosMutate } from '@/lib/zos/client-fetch';

type SettingKey = 'organization_name' | 'support_email' | 'public_site_url' | 'session_ttl_hours' | 'password_min_length' | 'audit_retention_days';

interface PublicSettings {
  company_name: string | null;
  legal_name: string | null;
  public_site_url: string | null;
  contact_email: string | null;
  updated_at: string | null;
}

const FIELDS: Array<{ key: SettingKey; label: string; hint: string; type: 'text' | 'email' | 'url' | 'number'; min?: number; max?: number; group: 'org' | 'security' }> = [
  { key: 'organization_name', label: 'Organization name', hint: 'Shown in operational surfaces.', type: 'text', group: 'org' },
  { key: 'support_email', label: 'Support email', hint: 'Destination for operator notifications.', type: 'email', group: 'org' },
  { key: 'public_site_url', label: 'Public site URL', hint: 'Canonical URL of the public website.', type: 'url', group: 'org' },
  { key: 'session_ttl_hours', label: 'Session lifetime (hours)', hint: 'Native ZOS session lifetime. 1–168.', type: 'number', min: 1, max: 168, group: 'security' },
  { key: 'password_min_length', label: 'Minimum password length', hint: 'Enforced when setting passwords. 8–128.', type: 'number', min: 8, max: 128, group: 'security' },
  { key: 'audit_retention_days', label: 'Audit retention (days)', hint: 'Retention target for the audit trail. 30–3650.', type: 'number', min: 30, max: 3650, group: 'security' },
];

export function SettingsConsole({
  initial,
  defaults,
  publicSettings,
  canManage,
}: {
  initial: Record<SettingKey, string>;
  defaults: Record<SettingKey, string>;
  publicSettings: PublicSettings | null;
  canManage: boolean;
}) {
  const router = useRouter();
  const [values, setValues] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function save() {
    setBusy(true); setMessage(''); setError('');
    try {
      const res = await zosMutate('/api/zos/v1/settings', { method: 'PATCH', body: JSON.stringify(values) });
      const json = await res.json().catch(() => null);
      if (!res.ok) { setError(json?.error?.message || 'Unable to save settings.'); return; }
      setValues(json.data.settings);
      setMessage('Settings saved.');
      router.refresh();
    } catch { setError('Network error while saving settings.'); } finally { setBusy(false); }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] tracking-[0.28em] uppercase text-gold/75">ZOS Studio Directorate</p>
          <h1 className="font-heading text-3xl mt-2 text-ivory">Settings</h1>
          <p className="text-sm text-muted mt-2">ZOS-owned organization, delivery and security configuration. Values are stored in the platform database.</p>
        </div>
        {canManage && (
          <button disabled={busy} onClick={save} className="inline-flex items-center gap-2 border border-gold/40 bg-gold/10 px-4 py-2 text-sm text-gold disabled:opacity-50">
            {busy ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Save settings
          </button>
        )}
      </div>

      {message && <p className="text-sm text-emerald-300 border border-emerald-500/30 bg-emerald-500/5 px-4 py-3">{message}</p>}
      {error && <p className="text-sm text-red-300 border border-red-500/30 bg-red-500/5 px-4 py-3">{error}</p>}

      <section className="border border-white/10 bg-[#09131d]/60 p-5 space-y-4">
        <h2 className="font-heading text-xl text-ivory flex items-center gap-2"><Settings2 size={16} className="text-gold/80" /> Organization</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {FIELDS.filter((f) => f.group === 'org').map((field) => (
            <Field key={field.key} field={field} value={values[field.key]} fallback={defaults[field.key]} disabled={!canManage} onChange={(v) => setValues((prev) => ({ ...prev, [field.key]: v }))} />
          ))}
        </div>
      </section>

      <section className="border border-white/10 bg-[#09131d]/60 p-5 space-y-4">
        <h2 className="font-heading text-xl text-ivory flex items-center gap-2"><ShieldCheck size={16} className="text-gold/80" /> Security &amp; identity</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {FIELDS.filter((f) => f.group === 'security').map((field) => (
            <Field key={field.key} field={field} value={values[field.key]} fallback={defaults[field.key]} disabled={!canManage} onChange={(v) => setValues((prev) => ({ ...prev, [field.key]: v }))} />
          ))}
        </div>
        <p className="text-xs text-muted">Session lifetime and password length are read live by the native ZOS auth service. Changes apply to new sessions and password operations.</p>
      </section>

      <section className="border border-white/10 bg-[#09131d]/60 p-5 space-y-3">
        <h2 className="font-heading text-xl text-ivory flex items-center gap-2"><Globe2 size={16} className="text-gold/80" /> Public website</h2>
        {publicSettings ? (
          <div className="grid gap-3 text-sm md:grid-cols-2 xl:grid-cols-3">
            <Row label="Company name" value={publicSettings.company_name || '—'} />
            <Row label="Legal name" value={publicSettings.legal_name || '—'} />
            <Row label="Public site URL" value={publicSettings.public_site_url || '—'} />
            <Row label="Contact email" value={publicSettings.contact_email || '—'} />
            <Row label="Website settings updated" value={publicSettings.updated_at ? new Date(publicSettings.updated_at).toLocaleString() : '—'} />
          </div>
        ) : (
          <p className="text-sm text-muted">Public website settings are managed in the Website Directorate.</p>
        )}
        <p className="text-xs text-muted">Public website content, navigation and appearance are managed in the Website Directorate, which writes to the same ZOS data layer the public site reads.</p>
      </section>
    </div>
  );
}

function Field({ field, value, fallback, disabled, onChange }: {
  field: (typeof FIELDS)[number];
  value: string;
  fallback: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block space-y-1">
      <span className="text-xs tracking-[0.12em] uppercase text-muted">{field.label}</span>
      <input
        type={field.type}
        min={field.min}
        max={field.max}
        value={value}
        placeholder={fallback}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-[#050b12] border border-white/10 px-3 py-2 text-sm text-ivory disabled:opacity-60"
      />
      <span className="block text-[11px] text-muted">{field.hint}</span>
    </label>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between gap-4 border-b border-white/6 pb-2"><span className="text-muted">{label}</span><span className="text-ivory text-right break-all">{value}</span></div>;
}
