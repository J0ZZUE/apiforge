import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BookOpen,
  KeyRound,
  LogOut,
  Moon,
  Search,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import { SEED_ORGANIZATIONS } from './data/seedOrganizations';
import type { Lifecycle, OrganizationData, RequestLogItem } from './data/types';
import { CommandPalette, type CommandItem } from './components/CommandPalette';
import { RequestInspectorDrawer } from './components/RequestInspectorDrawer';
import { ToastContainer, type ToastMessage } from './components/Toast';
import { AuthView, type AuthSession } from './views/auth/AuthView';
import { DashboardView } from './views/admin/DashboardView';
import { ServicesView } from './views/admin/ServicesView';
import { KeysAndConsumersView } from './views/admin/KeysAndConsumersView';
import { PoliciesAndAuditView } from './views/admin/PoliciesAndAuditView';
import { DeveloperPortalView } from './views/portal/DeveloperPortalView';

type Surface = 'admin' | 'portal';
type AdminTab = 'overview' | 'services' | 'keys' | 'policies';
type Theme = 'dark' | 'light';

const TAB_LABELS: Record<AdminTab, string> = {
  overview: 'Overview',
  services: 'Services & OpenAPI',
  keys: 'Consumers & Keys',
  policies: 'Policies & Audit',
};

export function App() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [orgs, setOrgs] = useState<OrganizationData[]>(SEED_ORGANIZATIONS);
  const [activeOrgId, setActiveOrgId] = useState<string>(SEED_ORGANIZATIONS[0].id);
  const [surface, setSurface] = useState<Surface>('admin');
  const [adminTab, setAdminTab] = useState<AdminTab>('overview');
  const [theme, setTheme] = useState<Theme>('dark');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [inspectedRequest, setInspectedRequest] = useState<RequestLogItem | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = (text: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const activeOrg = useMemo(
    () => orgs.find((o) => o.id === activeOrgId) ?? orgs[0],
    [orgs, activeOrgId]
  );

  const activeKeysCount = activeOrg.apiKeys.filter((k) => k.status === 'ACTIVE').length;
  const issueCount = activeOrg.recentRequests.filter((r) => r.statusCode >= 400).length;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (!session) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [session]);

  if (!session) {
    return (
      <>
        <AuthView
          orgs={orgs}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          onAuthenticated={(nextSession) => {
            setSession(nextSession);
            setActiveOrgId(nextSession.orgId);
            setSurface('admin');
            setAdminTab('overview');
            pushToast(`Signed in as ${nextSession.email}`);
          }}
        />
        <ToastContainer toasts={toasts} onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))} />
      </>
    );
  }

  const updateActiveOrg = (updater: (org: OrganizationData) => OrganizationData) => {
    setOrgs((prev) => prev.map((o) => (o.id === activeOrg.id ? updater(o) : o)));
  };

  const handleAddService = (name: string, slug: string, upstreamUrl: string) => {
    updateActiveOrg((org) => ({
      ...org,
      services: [
        {
          id: `svc-${Date.now()}`,
          slug,
          name,
          description: 'Registered via Admin Console.',
          upstreamUrl,
          visibility: 'PRIVATE',
          versions: [
            { id: `ver-${Date.now()}`, versionTag: 'v1', lifecycle: 'DRAFT', endpoints: [] },
          ],
        },
        ...org.services,
      ],
      auditLogs: [
        { id: `aud-${Date.now()}`, action: 'SERVICE_REGISTERED', actor: session.email, resource: slug, timestamp: new Date().toISOString() },
        ...org.auditLogs,
      ],
    }));
    pushToast(`Service "${name}" registered (Anti-SSRF passed)`);
  };

  const handleChangeLifecycle = (serviceId: string, versionId: string, lifecycle: Lifecycle) => {
    updateActiveOrg((org) => {
      const svc = org.services.find((s) => s.id === serviceId);
      const ver = svc?.versions.find((v) => v.id === versionId);
      return {
        ...org,
        services: org.services.map((s) =>
          s.id === serviceId
            ? {
                ...s,
                versions: s.versions.map((v) => (v.id === versionId ? { ...v, lifecycle } : v)),
              }
            : s
        ),
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            action: 'VERSION_LIFECYCLE_UPDATED',
            actor: session.email,
            resource: `${svc?.slug ?? serviceId}/${ver?.versionTag ?? versionId} → ${lifecycle}`,
            timestamp: new Date().toISOString(),
          },
          ...org.auditLogs,
        ],
      };
    });
    pushToast(`Version lifecycle updated to ${lifecycle}`);
  };

  const handleAddPolicy = (name: string, type: 'RATE_LIMIT' | 'QUOTA', rule: string) => {
    updateActiveOrg((org) => ({
      ...org,
      policies: [{ id: `pol-${Date.now()}`, name, type, rule, usagePct: 0 }, ...org.policies],
      auditLogs: [
        { id: `aud-${Date.now()}`, action: 'POLICY_CREATED', actor: session.email, resource: name, timestamp: new Date().toISOString() },
        ...org.auditLogs,
      ],
    }));
    pushToast(`Policy "${name}" created`);
  };

  const handleCreateKey = (name: string, consumerId: string) => {
    const prefix = Math.random().toString(16).slice(2, 10).padEnd(8, '0');
    const secretPart = Math.random().toString(36).slice(2, 18);
    const fullSecret = `af_live_${prefix}_${secretPart}`;

    updateActiveOrg((org) => ({
      ...org,
      apiKeys: [
        {
          id: `key-${Date.now()}`,
          name,
          consumerId,
          prefix,
          scopes: ['read'],
          rateLimitLabel: '120 req/min',
          status: 'ACTIVE',
          createdAt: new Date().toISOString(),
        },
        ...org.apiKeys,
      ],
      auditLogs: [
        { id: `aud-${Date.now()}`, action: 'API_KEY_CREATED', actor: session.email, resource: name, timestamp: new Date().toISOString() },
        ...org.auditLogs,
      ],
    }));
    pushToast(`API key "${name}" issued (one-time reveal)`);
    return fullSecret;
  };

  const handleRevokeKey = (keyId: string) => {
    updateActiveOrg((org) => {
      const target = org.apiKeys.find((k) => k.id === keyId);
      return {
        ...org,
        apiKeys: org.apiKeys.map((k) => (k.id === keyId ? { ...k, status: 'REVOKED' } : k)),
        auditLogs: [
          { id: `aud-${Date.now()}`, action: 'API_KEY_REVOKED', actor: session.email, resource: target?.name ?? keyId, timestamp: new Date().toISOString() },
          ...org.auditLogs,
        ],
      };
    });
    pushToast('API key revoked — Pub/Sub invalidation queued');
  };

  const commands: CommandItem[] = [
    { id: 'cmd-overview', label: 'Overview & Health Score', group: 'Admin', onSelect: () => { setSurface('admin'); setAdminTab('overview'); } },
    { id: 'cmd-services', label: 'Services & OpenAPI Diff', group: 'Admin', onSelect: () => { setSurface('admin'); setAdminTab('services'); } },
    { id: 'cmd-keys', label: 'Consumers & API Keys', group: 'Admin', onSelect: () => { setSurface('admin'); setAdminTab('keys'); } },
    { id: 'cmd-policies', label: 'Policies & Audit Log', group: 'Admin', onSelect: () => { setSurface('admin'); setAdminTab('policies'); } },
    { id: 'cmd-portal', label: 'Developer Portal', group: 'Surface', onSelect: () => setSurface('portal') },
    { id: 'cmd-theme', label: `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`, group: 'Preferences', onSelect: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')) },
    { id: 'cmd-logout', label: 'Sign out', group: 'Session', onSelect: () => setSession(null) },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <header
        className="glass-overlay flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b sticky top-0 z-30"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
              <defs>
                <linearGradient id="afMark" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#34d399" />
                </linearGradient>
              </defs>
              <rect width="32" height="32" rx="8" fill="url(#afMark)" />
              <path d="M9 16 L15 10 L21 16 L15 22 Z" fill="none" stroke="#082f49" strokeWidth="2.4" strokeLinejoin="round" />
              <circle cx="23" cy="16" r="2.6" fill="#082f49" />
            </svg>
            <span className="text-base font-bold tracking-tight">APIForge</span>
          </div>

          <span style={{ color: 'var(--border-hover)' }} aria-hidden="true">/</span>

          <select
            aria-label="Active organization"
            value={activeOrg.id}
            onChange={(e) => {
              setActiveOrgId(e.target.value);
              setInspectedRequest(null);
            }}
            className="text-xs px-2.5 py-1.5 rounded-lg border font-medium"
            style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
          >
            {orgs.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>

          <span
            className="hidden sm:inline-flex items-center gap-1.5 tabular-mono text-[10px] font-medium px-2.5 py-1 rounded-full border"
            style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)', backgroundColor: 'var(--bg-elevated)' }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: 'var(--status-warn)' }} />
            Demo Sandbox
          </span>
        </div>

        <nav aria-label="Primary surfaces" className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs border cursor-pointer"
            style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}
          >
            <Search className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
            <kbd
              className="tabular-mono text-[10px] px-1.5 py-0.5 rounded border leading-none"
              style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-muted)' }}
            >
              ⌘K
            </kbd>
          </button>

          <div
            className="flex items-center p-0.5 rounded-lg border"
            style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-elevated)' }}
          >
            <button
              type="button"
              onClick={() => setSurface('admin')}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer"
              style={{
                backgroundColor: surface === 'admin' ? 'var(--bg-surface)' : 'transparent',
                color: surface === 'admin' ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Admin Console
            </button>
            <button
              type="button"
              onClick={() => setSurface('portal')}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer"
              style={{
                backgroundColor: surface === 'portal' ? 'var(--bg-surface)' : 'transparent',
                color: surface === 'portal' ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              Developer Portal
            </button>
          </div>

          <button
            type="button"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            className="p-1.5 rounded-lg border cursor-pointer"
            style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            aria-label="Sign out"
            onClick={() => setSession(null)}
            className="p-1.5 rounded-lg border cursor-pointer"
            style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
          >
            <LogOut className="w-4 h-4" />
          </button>
        </nav>
      </header>

      <div className="flex-1 flex flex-col md:flex-row">
        {surface === 'admin' && (
          <aside
            className="w-full md:w-60 shrink-0 border-b md:border-b-0 md:border-r p-3.5 flex md:flex-col justify-between gap-4 overflow-x-auto"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
          >
            <div className="flex md:flex-col gap-4">
              <div className="flex md:flex-col gap-1">
                <div className="hidden md:block px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Observability
                </div>
                <SideNavBtn active={adminTab === 'overview'} onClick={() => setAdminTab('overview')} icon={<Activity className="w-4 h-4" />} label="Overview" count={issueCount > 0 ? issueCount : undefined} countTone="warn" />
              </div>

              <div className="flex md:flex-col gap-1">
                <div className="hidden md:block px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Governance
                </div>
                <SideNavBtn active={adminTab === 'services'} onClick={() => setAdminTab('services')} icon={<Server className="w-4 h-4" />} label="Services & OpenAPI" count={activeOrg.services.length} />
                <SideNavBtn active={adminTab === 'keys'} onClick={() => setAdminTab('keys')} icon={<KeyRound className="w-4 h-4" />} label="Consumers & Keys" count={activeKeysCount} />
              </div>

              <div className="flex md:flex-col gap-1">
                <div className="hidden md:block px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Security
                </div>
                <SideNavBtn active={adminTab === 'policies'} onClick={() => setAdminTab('policies')} icon={<SlidersHorizontal className="w-4 h-4" />} label="Policies & Audit" count={activeOrg.policies.length} />
              </div>
            </div>

            <div
              className="hidden md:block rounded-xl border p-3.5 text-[11px] space-y-1.5"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-hairline)' }}
            >
              <div className="flex items-center gap-1.5 font-semibold" style={{ color: 'var(--status-ok)' }}>
                <span className="w-1.5 h-1.5 rounded-full animate-pulse-dot" style={{ backgroundColor: 'var(--status-ok)' }} />
                System Status
              </div>
              <div className="tabular-mono flex justify-between" style={{ color: 'var(--text-secondary)' }}>
                <span>Data Plane</span><span>Netty</span>
              </div>
              <div className="tabular-mono flex justify-between" style={{ color: 'var(--text-secondary)' }}>
                <span>Isolation</span><span>PG18 RLS</span>
              </div>
              <div className="tabular-mono flex justify-between" style={{ color: 'var(--text-secondary)' }}>
                <span>Rate Limit</span><span>Valkey 8</span>
              </div>
            </div>
          </aside>
        )}

        <main className="flex-1 max-w-6xl w-full mx-auto px-5 py-6">
          <h1 className="sr-only">
            {surface === 'admin' ? `Admin Console — ${TAB_LABELS[adminTab]}` : 'Developer Portal'}
          </h1>

          {surface === 'portal' ? (
            <DeveloperPortalView org={activeOrg} />
          ) : adminTab === 'overview' ? (
            <DashboardView org={activeOrg} onInspectRequest={setInspectedRequest} />
          ) : adminTab === 'services' ? (
            <ServicesView org={activeOrg} onAddService={handleAddService} onChangeLifecycle={handleChangeLifecycle} />
          ) : adminTab === 'keys' ? (
            <KeysAndConsumersView org={activeOrg} onCreateKey={handleCreateKey} onRevokeKey={handleRevokeKey} />
          ) : (
            <PoliciesAndAuditView org={activeOrg} onAddPolicy={handleAddPolicy} />
          )}
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} items={commands} />
      <RequestInspectorDrawer request={inspectedRequest} onClose={() => setInspectedRequest(null)} />
      <ToastContainer toasts={toasts} onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))} />
    </div>
  );
}

function SideNavBtn({
  active,
  onClick,
  icon,
  label,
  count,
  countTone,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  count?: number;
  countTone?: 'warn';
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer text-left"
      style={{
        backgroundColor: active ? 'var(--accent-primary-bg)' : 'transparent',
        color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
      }}
    >
      <span className="flex items-center gap-2.5">
        {icon}
        {label}
      </span>
      {count !== undefined && (
        <span
          className="tabular-mono text-[10px] font-semibold px-1.5 py-0.5 rounded"
          style={{
            backgroundColor: countTone === 'warn' ? 'var(--status-error-bg)' : 'var(--bg-elevated)',
            color: countTone === 'warn' ? 'var(--status-error)' : 'var(--text-secondary)',
          }}
        >
          {count}
        </span>
      )}
    </button>
  );
}
