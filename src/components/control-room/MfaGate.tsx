'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Loader2, LogOut } from 'lucide-react';
import { zosMutate } from '@/lib/zos/client-fetch';

export function MfaGate({ email }: { email: string }) {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const res = await zosMutate('/api/zos/v1/auth/mfa/verify-login', {
        method: 'POST',
        body: JSON.stringify({ code }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) { setError(json?.error?.message || 'Verification failed.'); return; }
      router.refresh();
    } catch {
      setError('Network error while verifying your code.');
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    try { await zosMutate('/api/zos/v1/auth/logout', { method: 'POST' }); } catch { /* ignore */ }
    router.push('/zos/login');
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-midnight text-ivory flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md border border-gold/20 bg-[#09131d]/80 backdrop-blur-md p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 border border-gold/30 flex items-center justify-center text-gold"><ShieldCheck size={18} /></div>
          <div>
            <p className="text-[11px] tracking-[0.28em] uppercase text-gold/80">ZERO &amp; ONE</p>
            <h1 className="font-heading text-2xl text-ivory">Verify sign-in</h1>
          </div>
        </div>
        <p className="text-sm text-muted mb-6 leading-6">Enter the 6-digit code from your authenticator app for <span className="text-ivory">{email}</span>. Privileged sessions require MFA verification before access is granted.</p>
        <form onSubmit={verify} className="space-y-4">
          <label className="block">
            <span className="text-xs tracking-[0.16em] uppercase text-muted">Authenticator code</span>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="000000"
              className="mt-2 w-full bg-[#050b12] border border-white/10 px-4 py-3 text-ivory tracking-[0.5em] font-mono outline-none focus:border-gold/50"
              required
            />
          </label>
          {error && <div className="text-sm text-[#f0b0a8] border border-red-400/20 bg-red-400/5 px-3 py-2">{error}</div>}
          <button disabled={busy || code.length !== 6} className="w-full bg-gold/90 hover:bg-gold text-midnight font-medium py-3 px-4 transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
            {busy ? <Loader2 size={15} className="animate-spin" /> : <ShieldCheck size={15} />} {busy ? 'Verifying…' : 'Verify and continue'}
          </button>
        </form>
        <button onClick={signOut} className="mt-5 inline-flex items-center gap-2 text-xs text-muted hover:text-ivory">
          <LogOut size={13} /> Sign out
        </button>
      </div>
    </main>
  );
}
