'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  LayoutDashboard, Building2, Package, Server, Shield, BarChart3, Workflow, Plug, Settings, Menu, X, LogOut, ChevronRight, Search, Sparkles
} from 'lucide-react';
import type { ControlRoomSession } from '@/lib/control-room/auth';
import { CONTROL_ROOM_ROLE_LABELS } from '@/lib/control-room/rbac';

const NAV = [
  { href: '/zos/dashboard', label: 'Command Centre', icon: LayoutDashboard, perm: 'dashboard.read' },
  { href: '/zos/company', label: 'Company Office', icon: Building2, perm: 'company.read' },
  { href: '/zos/products', label: 'Product Directorate', icon: Package, perm: 'products.read' },
  { href: '/zos/infrastructure', label: 'Infrastructure', icon: Server, perm: 'infrastructure.read' },
  { href: '/zos/security', label: 'Security & Governance', icon: Shield, perm: 'security.read' },
  { href: '/zos/intelligence', label: 'Intelligence & Reports', icon: BarChart3, perm: 'dashboard.read' },
  { href: '/zos/automation', label: 'Automation Office', icon: Workflow, perm: 'automation.read' },
  { href: '/zos/integrations', label: 'Integration Registry', icon: Plug, perm: 'integrations.read' },
  { href: '/zos/ai', label: 'AI Orchestration', icon: Sparkles, perm: 'automation.read' },
  { href: '/zos/settings', label: 'Settings', icon: Settings, perm: 'settings.read' },
] as const;

export function ZosShell({ session, children }: { session: ControlRoomSession; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const roleLabel = session.role ? CONTROL_ROOM_ROLE_LABELS[session.role] : 'Unknown';

  async function logout() {
    await fetch('/api/zos/v1/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {});
    router.push('/zos/login');
    router.refresh();
  }

  const visibleNav = NAV.filter((item) => session.permissions.includes(item.perm as never) || session.role === 'super_admin' || session.role === 'admin');
  const crumbs = pathname.split('/').filter(Boolean).slice(1);

  return (
    <div className="min-h-screen bg-[#04090f] text-ivory flex">
      <aside className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-gold/15 bg-[#07111a]/95 backdrop-blur-md transform transition-transform md:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-16 px-5 flex items-center justify-between border-b border-gold/10">
          <Link href="/zos/dashboard" className="block">
            <div className="text-[10px] tracking-[0.3em] uppercase text-gold/75">ZERO & ONE</div>
            <div className="font-heading text-lg text-ivory">ZOS Studio</div>
          </Link>
          <button className="md:hidden text-muted" onClick={() => setOpen(false)} aria-label="Close menu"><X size={18} /></button>
        </div>
        <nav className="p-3 space-y-1 overflow-y-auto h-[calc(100vh-8rem)]">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className={`flex items-center gap-3 px-3 py-2.5 text-sm border transition-colors ${active ? 'border-gold/25 bg-gold/8 text-gold' : 'border-transparent text-[#cfc9bc] hover:bg-white/3 hover:text-ivory'}`}>
                <Icon size={16} className={active ? 'text-gold' : 'text-muted'} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gold/10 bg-[#07111a]">
          <Link href="/zos/account" onClick={() => setOpen(false)} className="block text-xs text-muted truncate hover:text-gold">{session.user.email}</Link>
          <div className="text-[11px] text-gold/70 mt-1">{roleLabel}</div>
          <Link href="/zos/account" onClick={() => setOpen(false)} className="mt-2 inline-flex items-center gap-1 text-[11px] text-muted hover:text-ivory">Account security</Link>
        </div>
      </aside>

      <div className="flex-1 md:ml-72 min-w-0">
        <header className="sticky top-0 z-30 h-16 border-b border-gold/10 bg-[#050b12]/85 backdrop-blur flex items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-3">
            <button className="md:hidden text-muted" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={18} /></button>
            <div className="flex items-center gap-2 text-xs text-muted">
              <span className="text-gold/70">ZOS Studio</span>
              {crumbs.map((c) => (
                <span key={c} className="flex items-center gap-2"><ChevronRight size={12} /><span className="capitalize">{c.replace(/-/g, ' ')}</span></span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 text-xs text-muted border border-white/10 px-3 py-2"><Search size={14} /><span>Navigate via directorate menu</span></div>
            <div className="hidden sm:flex items-center gap-2 text-xs text-muted border border-white/10 px-3 py-2"><span>Signed in · audited session</span></div>
            <button onClick={logout} className="inline-flex items-center gap-2 text-xs border border-white/10 px-3 py-2 text-muted hover:text-ivory hover:border-gold/30">
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </header>
        <main className="p-4 md:p-6 lg:p-8">{children}</main>
      </div>
      {open && <button className="fixed inset-0 bg-black/40 z-30 md:hidden" aria-label="Close overlay" onClick={() => setOpen(false)} />}
    </div>
  );
}
