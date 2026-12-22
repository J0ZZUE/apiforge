import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BookOpen,
  Command,
  KeyRound,
  Moon,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import { SEED_ORGANIZATIONS } from './data/seedOrganizations';
import type { OrganizationData, RequestLogItem } from './data/types';
import { CommandPalette, type CommandItem } from './components/CommandPalette';
import { RequestInspectorDrawer } from './components/RequestInspectorDrawer';
import { DashboardView } from './views/admin/DashboardView';
import { ServicesView } from './views/admin/ServicesView';
import { KeysAndConsumersView } from './views/admin/KeysAndConsumersView';
import { PoliciesAndAuditView } from './views/admin/PoliciesAndAuditView';
import { DeveloperPortalView } from './views/portal/DeveloperPortalView';

type Surface = 'admin' | 'portal';
type AdminTab = 'overview' | 'services' | 'keys' | 'policies';
type Theme = 'dark' | 'light';

export function App() {
  const [orgs, setOrgs] = useState<OrganizationData[]>(SEED_ORGANIZATIONS);
  const [activeOrgId, setActiveOrgId] = useState<string>(SEED_ORGANIZATIONS[0].id);
  const [surface, setSurface] = useState<Surface>('admin');
  const [adminTab, setAdminTab] = useState<AdminTab>('overview');
  const [theme, setTheme] = useState<Theme>('dark');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [inspectedRequest, setInspectedRequest] = useState<RequestLogItem | null>(null);

  const activeOrg = useMemo(
    () => orgs.find((o) => o.id === activeOrgId) ?? orgs[0],
    [orgs, activeOrgId]
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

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
            {
              id: `ver-${Date.now()}`,
              versionTag: 'v1',
              lifecycle: 'DRAFT',
              endpoints: [],
            },
          ],
        },
        ...org.services,
      ],
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          action: 'SERVICE_REGISTERED',
          actor: 'admin@apiforge.dev',
          resource: slug,
          timestamp: new Date().toISOString(),
        },
        ...org.auditLogs,
      ],
    }));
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
        {
          id: `aud-${Date.now()}`,
          action: 'API_KEY_CREATED',
          actor: 'admin@apiforge.dev',
          resource: name,
          timestamp: new Date().toISOString(),
        },
        ...org.auditLogs,
      ],
    }));
    return fullSecret;
  };

  const handleRevokeKey = (keyId: string) => {
    updateActiveOrg((org) => {
      const target = org.apiKeys.find((k) => k.id === keyId);
      return {
        ...org,
        apiKeys: org.apiKeys.map((k) => (k.id === keyId ? { ...k, status: 'REVOKED' } : k)),
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            action: 'API_KEY_REVOKED',
            actor: 'admin@apiforge.dev',
            resource: target?.name ?? keyId,
            timestamp: new Date().toISOString(),
          },
          ...org.auditLogs,
        ],
      };
    });
  };

  const commands: CommandItem[] = [
    { id: 'cmd-overview', label: 'Overview & Health Score', group: 'Admin', onSelect: () => { setSurface('admin'); setAdminTab('overview'); } },
    { id: 'cmd-services', label: 'Services & OpenAPI Diff', group: 'Admin', onSelect: () => { setSurface('admin'); setAdminTab('services'); } },
    { id: 'cmd-keys', label: 'Consumers & API Keys', group: 'Admin', onSelect: () => { setSurface('admin'); setAdminTab('keys'); } },
    { id: 'cmd-policies', label: 'Policies & Audit Log', group: 'Admin', onSelect: () => { setSurface('admin'); setAdminTab('policies'); } },
    { id: 'cmd-portal', label: 'Developer Portal', group: 'Surface', onSelect: () => setSurface('portal') },
    { id: 'cmd-theme', label: `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`, group: 'Preferences', onSelect: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')) },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <header
        className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex items-center gap-3">
          <span className="text-base font-semibold tracking-tight">APIForge</span>
          <select
            aria-label="Active organization"
            value={activeOrg.id}
            onChange={(e) => {
              setActiveOrgId(e.target.value);
              setInspectedRequest(null);
            }}
            className="text-xs px-2.5 py-1.5 rounded-md border font-medium"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            {orgs.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
          <span
            className="tabular-mono text-[10px] font-semibold px-2 py-0.5 rounded border"
            style={{
              borderColor: 'var(--status-warn)',
              color: 'var(--status-warn)',
              backgroundColor: 'var(--status-warn-bg)',
            }}
          >
            SYNTHETIC DEMO DATA
          </span>
        </div>

        <nav aria-label="Primary surfaces" className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs border cursor-pointer"
            style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
          >
            <Command className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="tabular-mono">⌘K</span>
          </button>
          <button
            type="button"
            onClick={() => setSurface('admin')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border cursor-pointer"
            style={{
              borderColor: surface === 'admin' ? 'var(--accent-primary)' : 'var(--border-hairline)',
              backgroundColor: surface === 'admin' ? 'var(--bg-elevated)' : 'transparent',
              color: 'var(--text-primary)',
            }}
          >
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            Admin Console
          </button>
          <button
            type="button"
            onClick={() => setSurface('portal')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border cursor-pointer"
            style={{
              borderColor: surface === 'portal' ? 'var(--accent-primary)' : 'var(--border-hairline)',
              backgroundColor: surface === 'portal' ? 'var(--bg-elevated)' : 'transparent',
              color: 'var(--text-primary)',
            }}
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            Developer Portal
          </button>
          <button
            type="button"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            className="p-1.5 rounded-md border cursor-pointer"
            style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </nav>
      </header>

      <div className="flex-1 flex flex-col md:flex-row">
        {surface === 'admin' && (
          <aside
            className="w-full md:w-56 shrink-0 border-b md:border-b-0 md:border-r p-3 flex md:flex-col gap-1 overflow-x-auto"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
          >
            <SideNavBtn active={adminTab === 'overview'} onClick={() => setAdminTab('overview')} icon={<Activity className="w-4 h-4" />} label="Overview" />
            <SideNavBtn active={adminTab === 'services'} onClick={() => setAdminTab('services')} icon={<Server className="w-4 h-4" />} label="Services & OpenAPI" />
            <SideNavBtn active={adminTab === 'keys'} onClick={() => setAdminTab('keys')} icon={<KeyRound className="w-4 h-4" />} label="Consumers & Keys" />
            <SideNavBtn active={adminTab === 'policies'} onClick={() => setAdminTab('policies')} icon={<SlidersHorizontal className="w-4 h-4" />} label="Policies & Audit" />
          </aside>
        )}

        <main className="flex-1 max-w-6xl w-full mx-auto px-5 py-6">
          <h1 className="sr-only">
            {surface === 'admin' ? 'Admin Console' : 'Developer Portal'}
          </h1>

          {surface === 'portal' ? (
            <DeveloperPortalView org={activeOrg} />
          ) : adminTab === 'overview' ? (
            <DashboardView org={activeOrg} onInspectRequest={setInspectedRequest} />
          ) : adminTab === 'services' ? (
            <ServicesView org={activeOrg} onAddService={handleAddService} />
          ) : adminTab === 'keys' ? (
            <KeysAndConsumersView
              org={activeOrg}
              onCreateKey={handleCreateKey}
              onRevokeKey={handleRevokeKey}
            />
          ) : (
            <PoliciesAndAuditView org={activeOrg} />
          )}
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} items={commands} />
      <RequestInspectorDrawer request={inspectedRequest} onClose={() => setInspectedRequest(null)} />
    </div>
  );
}

function SideNavBtn({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer text-left"
      style={{
        backgroundColor: active ? 'var(--accent-primary-bg)' : 'transparent',
        color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
      }}
    >
      {icon}
      {label}
    </button>
  );
}
