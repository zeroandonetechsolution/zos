'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Shield, Lock, AlertTriangle, Eye, EyeOff } from 'lucide-react';
import { getSafeControlRoomRedirect } from '@/lib/control-room/safe-redirect';

export function ZosLoginClient() {
  const router = useRouter();
  const search = useSearchParams();
  const next = getSafeControlRoomRedirect(search.get('next')?.replace('/control-room', '/zos'));
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/zos/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { data?: { mfaRequired?: boolean }; error?: { message?: string } };
      if (!res.ok) {
        setError(data.error?.message || 'Authentication failed.');
        return;
      }
      if (data.data?.mfaRequired) {
        router.push(next || '/zos/dashboard');
        router.refresh();
        return;
      }
      router.push(next || '/zos/dashboard');
      router.refresh();
    } catch {
      setError('Unable to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-midnight text-ivory flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md border border-gold/20 bg-[#09131d]/80 backdrop-blur-md p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="h-10 w-10 border border-gold/30 flex items-center justify-center text-gold"><Shield size={18} /></div>
          <div>
            <p className="text-[11px] tracking-[0.28em] uppercase text-gold/80">ZERO & ONE</p>
            <h1 className="font-heading text-2xl text-ivory">ZOS Studio</h1>
            <p className="text-[11px] text-muted mt-1">Unified Operating Platform</p>
          </div>
        </div>
        <p className="text-sm text-muted mb-6 leading-6">Authorized personnel only. Access is authenticated, permission-checked, and audited.</p>
        <form onSubmit={onSubmit} className="space-y-4">
          <label className="block">
            <span className="text-xs tracking-[0.16em] uppercase text-muted">Username</span>
            <input className="mt-2 w-full bg-[#050b12] border border-white/10 px-4 py-3 text-ivory outline-none focus:border-gold/50" type="text" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required />
          </label>
          <label className="block">
            <span className="text-xs tracking-[0.16em] uppercase text-muted">Password</span>
            <input className="mt-2 w-full bg-[#050b12] border border-white/10 px-4 py-3 text-ivory outline-none focus:border-gold/50" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="mt-2 mr-2 text-xs text-muted hover:text-gold">
              {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </label>
          {error && <div className="flex items-start gap-2 text-sm text-[#f0b0a8] border border-red-400/20 bg-red-400/5 px-3 py-2"><AlertTriangle size={15} className="mt-0.5 shrink-0" /><span>{error}</span></div>}
          <button disabled={loading} className="w-full mt-2 bg-gold/90 hover:bg-gold text-midnight font-medium py-3 px-4 transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
            <Lock size={15} />{loading ? 'Authenticating…' : 'Sign in to ZOS Studio'}
          </button>
        </form>
        <p className="mt-6 text-[11px] text-muted/80 leading-5">Sessions are authenticated, role-scoped, and audited. Privileged accounts with MFA enabled must complete a TOTP challenge at sign-in.</p>
      </div>
    </main>
  );
}
