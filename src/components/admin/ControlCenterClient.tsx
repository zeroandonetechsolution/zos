'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  Globe,
  Inbox,
  Layers,
  Loader2,
  Lock,
  LogOut,
  Newspaper,
  Package,
  RefreshCw,
  Save,
  Settings,
  Shield,
  Sparkles,
  Users,
} from 'lucide-react';

interface UserSession {
  id: number | string;
  email: string;
  fullName?: string;
  role?: string;
  accountStatus?: string;
}

interface SiteSettingsDoc {
  id: number | string;
  companyName: string;
  legalName: string;
  slogan: string;
  heroHeadline?: string;
  heroSupportingText?: string;
  closingHeadline?: string;
  contactEmail?: string;
  pressEmail?: string;
  careersEmail?: string;
  headquartersLabel?: string;
  seoDefaults?: {
    defaultTitle?: string;
    titleSuffix?: string;
    defaultDescription?: string;
  };
}

interface ContentDoc {
  id: number | string;
  title?: string;
  name?: string;
  slug?: string;
  workflowStatus?: string;
  featured?: boolean;
  announcementType?: string;
  developmentStatus?: string;
  updatedAt?: string;
}

interface EnquiryDoc {
  id: number | string;
  fullName: string;
  email: string;
  organization?: string;
  enquiryType: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

interface AuditDoc {
  id: number | string;
  action: string;
  resource?: string;
  actorEmail?: string;
  createdAt: string;
}

type TabKey =
  | 'overview'
  | 'settings'
  | 'content'
  | 'enquiries'
  | 'users_audit';

const CONTENT_COLLECTIONS = [
  { slug: 'pages', label: 'Pages', routePrefix: '' },
  { slug: 'news', label: 'Newsroom', routePrefix: '/newsroom' },
  { slug: 'articles', label: 'Insights', routePrefix: '/insights' },
  { slug: 'products', label: 'Products', routePrefix: '/products' },
  { slug: 'technologies', label: 'Technologies', routePrefix: '/technology' },
  { slug: 'research', label: 'Research', routePrefix: '/research' },
  { slug: 'careers', label: 'Careers', routePrefix: '/careers' },
] as const;

export function ControlCenterClient() {
  const [user, setUser] = useState<UserSession | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Data state
  const [stats, setStats] = useState<Record<string, number>>({});
  const [settings, setSettings] = useState<SiteSettingsDoc | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);

  const [selectedCollection, setSelectedCollection] = useState<string>('news');
  const [collectionDocs, setCollectionDocs] = useState<ContentDoc[]>([]);
  const [loadingCollection, setLoadingCollection] = useState(false);

  const [enquiries, setEnquiries] = useState<EnquiryDoc[]>([]);
  const [staffUsers, setStaffUsers] = useState<UserSession[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditDoc[]>([]);

  const showToast = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3200);
  };

  const checkSession = useCallback(async () => {
    setAuthLoading(true);
    try {
      const res = await fetch('/api/cms/users/me', { credentials: 'include' });
      if (res.ok) {
        const data = (await res.json()) as { user?: UserSession | null };
        setUser(data.user ?? null);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  const loadDashboardData = useCallback(async () => {
    if (!user) return;
    try {
      const [statsRes, settingsRes, enqRes, usersRes, auditRes] = await Promise.all([
        fetch('/api/v1/admin/dashboard-stats', { credentials: 'include' }),
        fetch('/api/cms/site-settings?limit=1', { credentials: 'include' }),
        fetch('/api/cms/enquiries?limit=30&sort=-createdAt', { credentials: 'include' }),
        fetch('/api/cms/users?limit=30', { credentials: 'include' }),
        fetch('/api/cms/audit-logs?limit=20&sort=-createdAt', { credentials: 'include' }),
      ]);

      if (statsRes.ok) {
        const s = (await statsRes.json()) as { collections?: Record<string, number> };
        setStats(s.collections ?? {});
      }
      if (settingsRes.ok) {
        const sd = (await settingsRes.json()) as { docs?: SiteSettingsDoc[] };
        if (sd.docs?.[0]) setSettings(sd.docs[0]);
      }
      if (enqRes.ok) {
        const ed = (await enqRes.json()) as { docs?: EnquiryDoc[] };
        setEnquiries(ed.docs ?? []);
      }
      if (usersRes.ok) {
        const ud = (await usersRes.json()) as { docs?: UserSession[] };
        setStaffUsers(ud.docs ?? []);
      }
      if (auditRes.ok) {
        const ad = (await auditRes.json()) as { docs?: AuditDoc[] };
        setAuditLogs(ad.docs ?? []);
      }
    } catch {
      showToast('err', 'Failed to refresh control center data.');
    }
  }, [user]);

  const loadCollectionDocs = useCallback(
    async (col: string) => {
      if (!user) return;
      setLoadingCollection(true);
      try {
        const res = await fetch(`/api/cms/${col}?limit=50&sort=-updatedAt`, {
          credentials: 'include',
        });
        if (res.ok) {
          const data = (await res.json()) as { docs?: ContentDoc[] };
          setCollectionDocs(data.docs ?? []);
        }
      } catch {
        setCollectionDocs([]);
      } finally {
        setLoadingCollection(false);
      }
    },
    [user],
  );

  useEffect(() => {
    if (user) {
      void loadDashboardData();
      void loadCollectionDocs(selectedCollection);
    }
  }, [user, loadDashboardData, loadCollectionDocs, selectedCollection]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/cms/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        setLoginError('Invalid email or password, or account locked.');
        return;
      }
      const data = (await res.json()) as { user?: UserSession };
      setUser(data.user ?? null);
      setPassword('');
    } catch {
      setLoginError('Unable to reach authentication service.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/cms/users/logout', {
      method: 'POST',
      credentials: 'include',
    });
    setUser(null);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSavingSettings(true);
    try {
      const res = await fetch(`/api/cms/site-settings/${settings.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          companyName: settings.companyName,
          legalName: settings.legalName,
          slogan: settings.slogan,
          heroHeadline: settings.heroHeadline,
          heroSupportingText: settings.heroSupportingText,
          closingHeadline: settings.closingHeadline,
          contactEmail: settings.contactEmail,
          pressEmail: settings.pressEmail,
          careersEmail: settings.careersEmail,
          headquartersLabel: settings.headquartersLabel,
          seoDefaults: settings.seoDefaults,
        }),
      });
      if (res.ok) {
        showToast('ok', 'Site settings saved and live across the website.');
      } else {
        showToast('err', 'Permission denied or validation error saving settings.');
      }
    } catch {
      showToast('err', 'Network error while saving settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const togglePublishStatus = async (doc: ContentDoc) => {
    const nextStatus = doc.workflowStatus === 'published' ? 'draft' : 'published';
    const res = await fetch(`/api/cms/${selectedCollection}/${doc.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        workflowStatus: nextStatus,
        ...(nextStatus === 'published' ? { publishedAt: new Date().toISOString() } : {}),
      }),
    });
    if (res.ok) {
      showToast('ok', `Updated status to ${nextStatus}.`);
      void loadCollectionDocs(selectedCollection);
    } else {
      showToast('err', 'Unable to update workflow status (check role permissions).');
    }
  };

  const toggleFeatured = async (doc: ContentDoc) => {
    const nextFeatured = !doc.featured;
    const res = await fetch(`/api/cms/${selectedCollection}/${doc.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ featured: nextFeatured }),
    });
    if (res.ok) {
      showToast('ok', nextFeatured ? 'Marked as featured.' : 'Removed from featured.');
      void loadCollectionDocs(selectedCollection);
    } else {
      showToast('err', 'Unable to update featured flag.');
    }
  };

  const updateEnquiryStatus = async (id: number | string, status: string) => {
    const res = await fetch(`/api/cms/enquiries/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      showToast('ok', `Enquiry marked as ${status.replace(/_/g, ' ')}.`);
      void loadDashboardData();
    } else {
      showToast('err', 'Unable to update enquiry status.');
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-midnight text-ivory">
        <Loader2 className="h-6 w-6 animate-spin text-gold" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-16">
        <div className="institutional-panel w-full rounded-xl p-8">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-gold">
            <Lock className="h-4 w-4" />
            <span>Authorized Personnel</span>
          </div>
          <h1 className="mt-3 font-display text-3xl text-ivory">
            ZERO &amp; ONE Control Center
          </h1>
          <p className="mt-2 text-sm text-muted">
            Sign in with your CMS administrator credentials to manage site settings, content, newsroom, products, and enquiries.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="cc-email" className="block font-mono text-xs uppercase tracking-wider text-ivory/80">
                Email
              </label>
              <input
                id="cc-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@zeroandonetech.example"
                className="mt-1.5 w-full rounded border border-gold/30 bg-midnight px-3.5 py-2.5 text-sm text-ivory focus:border-champagne focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="cc-password" className="block font-mono text-xs uppercase tracking-wider text-ivory/80">
                Password
              </label>
              <input
                id="cc-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full rounded border border-gold/30 bg-midnight px-3.5 py-2.5 text-sm text-ivory focus:border-champagne focus:outline-none"
              />
            </div>

            {loginError && (
              <p className="rounded border border-red-500/40 bg-red-950/40 px-3 py-2 text-xs text-red-200">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-medium text-midnight transition-colors hover:bg-champagne disabled:opacity-60"
            >
              {loggingIn && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Sign In to Control Center</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-midnight text-ivory">
      {/* Top Control Header */}
      <section className="border-b border-gold/25 bg-navy/50 py-10">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-6 px-4 sm:px-8">
          <div>
            <div className="kicker-line">Executive Control Center</div>
            <h1 className="mt-3 font-display text-3xl sm:text-4xl text-ivory">
              ZERO &amp; ONE Platform Administration
            </h1>
            <p className="mt-1 font-mono text-xs text-muted">
              Signed in as <span className="text-champagne">{user.email}</span> ({user.role?.replace(/_/g, ' ') || 'staff'})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                void loadDashboardData();
                void loadCollectionDocs(selectedCollection);
                showToast('ok', 'Data refreshed.');
              }}
              className="inline-flex items-center gap-2 rounded-full border border-gold/35 px-4 py-2 font-mono text-xs uppercase tracking-wider text-ivory/85 hover:border-champagne hover:text-champagne"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </button>

            <Link
              href="/cms-studio"
              className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2 font-mono text-xs font-medium uppercase tracking-wider text-midnight hover:bg-champagne"
            >
              <span>Open Full CMS Studio</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-full border border-gold/25 px-4 py-2 font-mono text-xs uppercase tracking-wider text-muted hover:border-red-400/50 hover:text-ivory"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto mt-8 flex max-w-[1440px] flex-wrap gap-2 px-4 sm:px-8">
          {(
            [
              { id: 'overview', label: 'Overview', icon: Layers },
              { id: 'settings', label: 'Site & Brand Settings', icon: Settings },
              { id: 'content', label: 'Content & Publishing', icon: Newspaper },
              { id: 'enquiries', label: `Enquiries (${enquiries.length})`, icon: Inbox },
              { id: 'users_audit', label: 'Users & Audit Logs', icon: Shield },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-mono text-xs uppercase tracking-wider transition-colors ${
                  active
                    ? 'border-gold bg-gold text-midnight font-medium'
                    : 'border-gold/25 text-ivory/80 hover:border-gold/60 hover:text-champagne'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {toast && (
        <div className="mx-auto mt-6 max-w-[1440px] px-4 sm:px-8">
          <div
            className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-sm ${
              toast.type === 'ok'
                ? 'border-teal/45 bg-teal/10 text-ivory'
                : 'border-red-500/45 bg-red-950/40 text-red-200'
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-teal" />
            <span>{toast.text}</span>
          </div>
        </div>
      )}

      <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8">
        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-10">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {[
                { label: 'Pages', count: stats.pages ?? 0, col: 'pages', icon: Globe },
                { label: 'Products', count: stats.products ?? 0, col: 'products', icon: Package },
                { label: 'Technologies', count: stats.technologies ?? 0, col: 'technologies', icon: Sparkles },
                { label: 'Research', count: stats.research ?? 0, col: 'research', icon: FileText },
                { label: 'Insights', count: stats.articles ?? 0, col: 'articles', icon: FileText },
                { label: 'Newsroom', count: stats.news ?? 0, col: 'news', icon: Newspaper },
                { label: 'Careers', count: stats.careers ?? 0, col: 'careers', icon: Users },
                { label: 'Enquiries', count: enquiries.length, col: 'enquiries', icon: Inbox },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div key={card.label} className="institutional-panel rounded-lg p-6">
                    <div className="flex items-center justify-between text-gold">
                      <span className="font-mono text-xs uppercase tracking-wider">{card.label}</span>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="mt-3 font-display text-4xl text-ivory">{card.count}</div>
                    <Link
                      href={`/cms-studio/collections/${card.col}`}
                      className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-champagne hover:underline"
                    >
                      Manage in Studio &rarr;
                    </Link>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="institutional-panel rounded-lg p-6">
                <h2 className="font-heading text-xl text-ivory">Quick Actions</h2>
                <p className="mt-1 text-sm text-muted">
                  Create or edit any website entity directly in Payload CMS Studio.
                </p>
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    { label: 'New Newsroom Dispatch', href: '/cms-studio/collections/news/create' },
                    { label: 'New Insight Essay', href: '/cms-studio/collections/articles/create' },
                    { label: 'Edit Navigation Menus', href: '/cms-studio/collections/navigation' },
                    { label: 'Upload Media Assets', href: '/cms-studio/collections/media' },
                  ].map((act) => (
                    <Link
                      key={act.href}
                      href={act.href}
                      className="flex items-center justify-between rounded border border-gold/25 bg-midnight/70 px-4 py-3 text-sm text-ivory hover:border-champagne hover:text-champagne"
                    >
                      <span>{act.label}</span>
                      <ExternalLink className="h-3.5 w-3.5 text-gold" />
                    </Link>
                  ))}
                </div>
              </div>

              <div className="institutional-panel rounded-lg p-6">
                <h2 className="font-heading text-xl text-ivory">System Health</h2>
                <ul className="mt-4 space-y-3 text-sm">
                  <li className="flex items-center justify-between border-b border-gold/15 pb-2">
                    <span className="text-muted">PostgreSQL &amp; Payload CMS</span>
                    <span className="font-mono text-xs uppercase text-teal">Operational</span>
                  </li>
                  <li className="flex items-center justify-between border-b border-gold/15 pb-2">
                    <span className="text-muted">Public Sitemap</span>
                    <Link href="/sitemap.xml" className="font-mono text-xs text-champagne hover:underline">
                      /sitemap.xml
                    </Link>
                  </li>
                  <li className="flex items-center justify-between">
                    <span className="text-muted">Live Website</span>
                    <Link href="/" className="font-mono text-xs text-champagne hover:underline">
                      View Public Site &rarr;
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SITE SETTINGS */}
        {activeTab === 'settings' && settings && (
          <form onSubmit={handleSaveSettings} className="institutional-panel max-w-4xl rounded-xl p-8 space-y-6">
            <div className="border-b border-gold/20 pb-4">
              <h2 className="font-heading text-2xl text-ivory">Global Site &amp; Brand Controls</h2>
              <p className="mt-1 text-sm text-muted">
                Changes saved here immediately update the homepage, footer, contact page, and default SEO metadata.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-gold">Company Name</label>
                <input
                  type="text"
                  value={settings.companyName || ''}
                  onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
                  className="mt-1.5 w-full rounded border border-gold/30 bg-midnight px-3.5 py-2.5 text-sm text-ivory focus:border-champagne focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-gold">Legal Entity Name</label>
                <input
                  type="text"
                  value={settings.legalName || ''}
                  onChange={(e) => setSettings({ ...settings, legalName: e.target.value })}
                  className="mt-1.5 w-full rounded border border-gold/30 bg-midnight px-3.5 py-2.5 text-sm text-ivory focus:border-champagne focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-gold">Official Slogan</label>
              <input
                type="text"
                value={settings.slogan || ''}
                onChange={(e) => setSettings({ ...settings, slogan: e.target.value })}
                className="mt-1.5 w-full rounded border border-gold/30 bg-midnight px-3.5 py-2.5 text-sm text-ivory focus:border-champagne focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-gold">Hero Supporting Text</label>
              <textarea
                rows={3}
                value={settings.heroSupportingText || ''}
                onChange={(e) => setSettings({ ...settings, heroSupportingText: e.target.value })}
                className="mt-1.5 w-full rounded border border-gold/30 bg-midnight px-3.5 py-2.5 text-sm text-ivory focus:border-champagne focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-gold">Closing Headline</label>
              <input
                type="text"
                value={settings.closingHeadline || ''}
                onChange={(e) => setSettings({ ...settings, closingHeadline: e.target.value })}
                className="mt-1.5 w-full rounded border border-gold/30 bg-midnight px-3.5 py-2.5 text-sm text-ivory focus:border-champagne focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-gold">Contact Email</label>
                <input
                  type="email"
                  value={settings.contactEmail || ''}
                  onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                  className="mt-1.5 w-full rounded border border-gold/30 bg-midnight px-3.5 py-2.5 text-sm text-ivory focus:border-champagne focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-gold">Press Email</label>
                <input
                  type="email"
                  value={settings.pressEmail || ''}
                  onChange={(e) => setSettings({ ...settings, pressEmail: e.target.value })}
                  className="mt-1.5 w-full rounded border border-gold/30 bg-midnight px-3.5 py-2.5 text-sm text-ivory focus:border-champagne focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-gold">Careers Email</label>
                <input
                  type="email"
                  value={settings.careersEmail || ''}
                  onChange={(e) => setSettings({ ...settings, careersEmail: e.target.value })}
                  className="mt-1.5 w-full rounded border border-gold/30 bg-midnight px-3.5 py-2.5 text-sm text-ivory focus:border-champagne focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3 text-sm font-medium text-midnight hover:bg-champagne disabled:opacity-60"
              >
                {savingSettings ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                <span>Save Site Settings</span>
              </button>
            </div>
          </form>
        )}

        {/* TAB 3: CONTENT & PUBLISHING */}
        {activeTab === 'content' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {CONTENT_COLLECTIONS.map((col) => (
                  <button
                    key={col.slug}
                    type="button"
                    onClick={() => setSelectedCollection(col.slug)}
                    className={`rounded-full border px-4 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors ${
                      selectedCollection === col.slug
                        ? 'border-gold bg-gold text-midnight font-medium'
                        : 'border-gold/25 text-ivory/80 hover:border-gold/60'
                    }`}
                  >
                    {col.label}
                  </button>
                ))}
              </div>

              <Link
                href={`/cms-studio/collections/${selectedCollection}/create`}
                className="inline-flex items-center gap-2 rounded-full border border-champagne/60 px-4 py-2 font-mono text-xs uppercase tracking-wider text-champagne hover:bg-gold/10"
              >
                <span>+ Create New</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="institutional-panel overflow-hidden rounded-lg">
              {loadingCollection ? (
                <div className="flex items-center gap-2 p-8 text-sm text-muted">
                  <Loader2 className="h-4 w-4 animate-spin text-gold" />
                  Loading records...
                </div>
              ) : collectionDocs.length === 0 ? (
                <div className="p-8 text-sm text-muted">No records in this collection yet.</div>
              ) : (
                <div className="divide-y divide-gold/15">
                  {collectionDocs.map((doc) => (
                    <div
                      key={String(doc.id)}
                      className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="font-heading text-lg text-ivory">
                          {doc.title || doc.name || doc.slug}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-3 font-mono text-xs text-muted">
                          {doc.slug && <span>/{doc.slug}</span>}
                          <span
                            className={`rounded-full border px-2.5 py-0.5 uppercase ${
                              doc.workflowStatus === 'published'
                                ? 'border-teal/50 text-teal'
                                : 'border-gold/40 text-champagne'
                            }`}
                          >
                            {doc.workflowStatus || 'draft'}
                          </span>
                          {doc.featured && (
                            <span className="text-gold">★ Featured</span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => togglePublishStatus(doc)}
                          className="rounded-full border border-gold/35 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-ivory hover:border-champagne hover:text-champagne"
                        >
                          {doc.workflowStatus === 'published' ? 'Unpublish' : 'Publish'}
                        </button>

                        {(selectedCollection === 'news' ||
                          selectedCollection === 'articles' ||
                          selectedCollection === 'products') && (
                          <button
                            type="button"
                            onClick={() => toggleFeatured(doc)}
                            className="rounded-full border border-gold/25 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-muted hover:border-gold hover:text-champagne"
                          >
                            {doc.featured ? 'Unfeature' : 'Feature'}
                          </button>
                        )}

                        <Link
                          href={`/cms-studio/collections/${selectedCollection}/${doc.id}`}
                          className="inline-flex items-center gap-1 rounded-full border border-gold/25 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-champagne hover:bg-gold/10"
                        >
                          <span>Edit</span>
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: ENQUIRIES */}
        {activeTab === 'enquiries' && (
          <div className="space-y-4">
            {enquiries.length === 0 ? (
              <div className="institutional-panel rounded-lg p-8 text-sm text-muted">
                No enquiries submitted yet.
              </div>
            ) : (
              enquiries.map((enq) => (
                <div key={String(enq.id)} className="institutional-panel rounded-lg p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="font-mono text-xs uppercase tracking-wider text-teal">
                        {enq.enquiryType} &middot; {enq.status.replace(/_/g, ' ')}
                      </div>
                      <h3 className="mt-1 font-heading text-xl text-ivory">{enq.subject}</h3>
                      <p className="mt-1 text-xs text-muted">
                        From {enq.fullName} ({enq.email})
                        {enq.organization ? ` — ${enq.organization}` : ''}
                      </p>
                    </div>

                    <select
                      aria-label={`Status for ${enq.subject}`}
                      value={enq.status}
                      onChange={(e) => updateEnquiryStatus(enq.id, e.target.value)}
                      className="rounded border border-gold/35 bg-midnight px-3 py-1.5 font-mono text-xs text-ivory"
                    >
                      <option value="new">New</option>
                      <option value="in_review">In Review</option>
                      <option value="responded">Responded</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-ivory/85">{enq.message}</p>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 5: USERS & AUDIT LOGS */}
        {activeTab === 'users_audit' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="institutional-panel rounded-lg p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-xl text-ivory">Staff &amp; RBAC Accounts</h2>
                <Link
                  href="/cms-studio/collections/users"
                  className="font-mono text-xs text-champagne hover:underline"
                >
                  Manage Users &rarr;
                </Link>
              </div>
              <div className="mt-4 divide-y divide-gold/15">
                {staffUsers.map((u) => (
                  <div key={String(u.id)} className="flex items-center justify-between py-3">
                    <div>
                      <div className="text-sm font-medium text-ivory">{u.fullName || u.email}</div>
                      <div className="font-mono text-xs text-muted">{u.email}</div>
                    </div>
                    <span className="rounded-full border border-gold/30 px-3 py-0.5 font-mono text-[11px] uppercase text-champagne">
                      {u.role?.replace(/_/g, ' ')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="institutional-panel rounded-lg p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-xl text-ivory">Recent Audit Logs</h2>
                <Link
                  href="/cms-studio/collections/audit-logs"
                  className="font-mono text-xs text-champagne hover:underline"
                >
                  Full Audit Trail &rarr;
                </Link>
              </div>
              <div className="mt-4 divide-y divide-gold/15">
                {auditLogs.length === 0 ? (
                  <p className="py-4 text-sm text-muted">No audit events recorded yet.</p>
                ) : (
                  auditLogs.map((log) => (
                    <div key={String(log.id)} className="py-3 text-xs">
                      <div className="font-mono text-champagne">{log.action}</div>
                      <div className="mt-0.5 text-muted">
                        {log.actorEmail || 'system'} &middot;{' '}
                        {new Date(log.createdAt).toLocaleString()}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
