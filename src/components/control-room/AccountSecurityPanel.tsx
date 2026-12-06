'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, ShieldAlert, KeyRound, Loader2, Copy, Check } from 'lucide-react';
import { zosMutate } from '@/lib/zos/client-fetch';

interface SetupData {
  secret: string;
  otpauthUrl: string;
  account: string;
  issuer: string;
}

export function AccountSecurityPanel({ initialMfaEnabled, email, role }: { initialMfaEnabled: boolean; email: string; role: string }) {
  const router = useRouter();
  const [mfaEnabled, setMfaEnabled] = useState(initialMfaEnabled);
  const [setup, setSetup] = useState<SetupData | null>(null);
  const [code, setCode] = useState('');
  const [disableCode, setDisableCode] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  async function post(url: string, body: unknown) {
    const res = await zosMutate(url, { method: 'POST', body: JSON.stringify(body) });
    const json = await res.json().catch(() => null);
    if (!res.ok) throw new Error(json?.error?.message || 'Request failed.');
    return json;
  }

  async function startSetup() {
    setBusy('setup'); setMessage(''); setError('');
    try {
      const json = await post('/api/zos/v1/auth/mfa/setup', {});
      setSetup(json.data as SetupData);
      setMessage('Scan or enter the secret in your authenticator app, then confirm with a 6-digit code.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to start MFA setup.'); } finally { setBusy(null); }
  }

  async function confirmSetup() {
    setBusy('confirm'); setMessage(''); setError('');
    try {
      await post('/api/zos/v1/auth/mfa/verify', { code });
      setMfaEnabled(true);
      setSetup(null);
      setCode('');
      setMessage('MFA enabled. You will be asked for a code at sign-in.');
      router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : 'Verification failed.'); } finally { setBusy(null); }
  }

  async function disable() {
    setBusy('disable'); setMessage(''); setError('');
    try {
      await post('/api/zos/v1/auth/mfa/disable', { code: disableCode });
      setMfaEnabled(false);
      setDisableCode('');
      setMessage('MFA disabled.');
      router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to disable MFA.'); } finally { setBusy(null); }
  }

  async function copySecret() {
    if (!setup) return;
    try {
      await navigator.clipboard.writeText(setup.secret);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch { /* clipboard unavailable */ }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] tracking-[0.28em] uppercase text-gold/75">ZOS Studio Account</p>
        <h1 className="font-heading text-3xl mt-2 text-ivory">Account security</h1>
        <p className="text-sm text-muted mt-2">{email} · {role}</p>
      </div>

      {message && <p className="text-sm text-emerald-300 border border-emerald-500/30 bg-emerald-500/5 px-4 py-3 break-words">{message}</p>}
      {error && <p className="text-sm text-red-300 border border-red-500/30 bg-red-500/5 px-4 py-3">{error}</p>}

      <section className="border border-white/10 bg-[#09131d]/60 p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-heading text-xl text-ivory flex items-center gap-2">
            {mfaEnabled ? <ShieldCheck size={18} className="text-emerald-300" /> : <ShieldAlert size={18} className="text-amber-300" />}
            Multi-factor authentication
          </h2>
          <span className={`text-xs ${mfaEnabled ? 'text-emerald-300' : 'text-amber-300'}`}>{mfaEnabled ? 'Enabled' : 'Not enabled'}</span>
        </div>

        {!mfaEnabled && !setup && (
          <div className="space-y-3">
            <p className="text-sm text-muted leading-6">Protect this account with a time-based one-time password (TOTP) from an authenticator app. MFA is required for privileged roles when enabled.</p>
            <button disabled={busy === 'setup'} onClick={startSetup} className="inline-flex items-center gap-2 border border-gold/40 bg-gold/10 px-4 py-2 text-sm text-gold disabled:opacity-50">
              {busy === 'setup' ? <Loader2 size={15} className="animate-spin" /> : <KeyRound size={15} />} Start MFA setup
            </button>
          </div>
        )}

        {setup && (
          <div className="space-y-4">
            <p className="text-sm text-muted">Add this account to your authenticator app, or enter the secret manually.</p>
            <div className="flex flex-wrap items-center gap-2">
              <code className="text-sm text-ivory bg-[#050b12] border border-white/10 px-3 py-2 font-mono break-all">{setup.secret}</code>
              <button onClick={copySecret} className="inline-flex items-center gap-1 border border-white/15 px-2 py-2 text-xs text-muted hover:text-gold">{copied ? <Check size={13} /> : <Copy size={13} />} {copied ? 'Copied' : 'Copy'}</button>
            </div>
            <p className="text-xs text-muted break-all font-mono">{setup.otpauthUrl}</p>
            <label className="block max-w-xs">
              <span className="text-xs tracking-[0.14em] uppercase text-muted">6-digit code</span>
              <input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" placeholder="000000" className="mt-2 w-full bg-[#050b12] border border-white/10 px-3 py-2 text-ivory tracking-[0.4em] font-mono" />
            </label>
            <div className="flex gap-2">
              <button disabled={busy === 'confirm' || code.length !== 6} onClick={confirmSetup} className="inline-flex items-center gap-2 border border-gold/40 bg-gold/10 px-4 py-2 text-sm text-gold disabled:opacity-50">
                {busy === 'confirm' ? <Loader2 size={15} className="animate-spin" /> : <ShieldCheck size={15} />} Confirm and enable
              </button>
              <button onClick={() => { setSetup(null); setCode(''); }} className="border border-white/15 px-4 py-2 text-sm text-muted hover:text-ivory">Cancel</button>
            </div>
          </div>
        )}

        {mfaEnabled && (
          <div className="space-y-3">
            <p className="text-sm text-muted leading-6">MFA is active. Enter a current authenticator code to disable it. Privileged sessions require MFA verification at sign-in.</p>
            <label className="block max-w-xs">
              <span className="text-xs tracking-[0.14em] uppercase text-muted">Current 6-digit code</span>
              <input value={disableCode} onChange={(e) => setDisableCode(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" placeholder="000000" className="mt-2 w-full bg-[#050b12] border border-white/10 px-3 py-2 text-ivory tracking-[0.4em] font-mono" />
            </label>
            <button disabled={busy === 'disable' || disableCode.length !== 6} onClick={disable} className="inline-flex items-center gap-2 border border-red-500/30 bg-red-500/5 px-4 py-2 text-sm text-red-300 disabled:opacity-50">
              {busy === 'disable' ? <Loader2 size={15} className="animate-spin" /> : <ShieldAlert size={15} />} Disable MFA
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
