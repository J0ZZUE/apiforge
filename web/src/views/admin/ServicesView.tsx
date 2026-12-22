import { useState } from 'react';
import { GitCompare, Plus } from 'lucide-react';
import type { Lifecycle, OrganizationData } from '../../data/types';
import { LifecycleBadge, MethodBadge } from '../../components/MethodBadge';

interface ServicesViewProps {
  org: OrganizationData;
  onAddService: (name: string, slug: string, upstreamUrl: string) => void;
  onChangeLifecycle: (serviceId: string, versionId: string, lifecycle: Lifecycle) => void;
}

const BLOCKED_HOSTS = ['localhost', '127.0.0.1', '169.254.169.254', '[::1]'];
const LIFECYCLES: Lifecycle[] = ['DRAFT', 'PUBLISHED', 'DEPRECATED', 'RETIRED'];

export function ServicesView({ org, onAddService, onChangeLifecycle }: ServicesViewProps) {
  const [name, setName] = useState('');
  const [upstreamUrl, setUpstreamUrl] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = upstreamUrl.trim();
    if (!trimmed.startsWith('https://') && !trimmed.startsWith('http://')) {
      setError('Upstream URL must use http:// or https://');
      return;
    }
    try {
      const host = new URL(trimmed).hostname.toLowerCase();
      if (
        BLOCKED_HOSTS.includes(host) ||
        host.startsWith('10.') ||
        host.startsWith('192.168.') ||
        host.startsWith('172.16.')
      ) {
        setError('Blocked by Anti-SSRF policy: private, loopback, or metadata hosts are not allowed.');
        return;
      }
    } catch {
      setError('Upstream URL is malformed.');
      return;
    }
    const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!slug) {
      setError('Service name is required.');
      return;
    }
    onAddService(name.trim(), slug, trimmed);
    setName('');
    setUpstreamUrl('');
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border p-5 space-y-3"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Plus className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
          Register Service (Anti-SSRF validated)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Service name (e.g. Billing API)"
            className="px-3 py-2 rounded-lg border text-sm bg-transparent"
            style={{ borderColor: 'var(--border-hairline)' }}
          />
          <input
            type="text"
            value={upstreamUrl}
            onChange={(e) => setUpstreamUrl(e.target.value)}
            placeholder="https://billing.api.example.com"
            className="px-3 py-2 rounded-lg border text-sm bg-transparent tabular-mono"
            style={{ borderColor: 'var(--border-hairline)' }}
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-fg)' }}
          >
            Register Service
          </button>
        </div>
        {error && (
          <p className="text-xs font-medium" style={{ color: 'var(--status-error)' }}>
            {error}
          </p>
        )}
      </form>

      <div className="space-y-4">
        {org.services.map((service) => (
          <section
            key={service.id}
            className="rounded-xl border p-5 space-y-4"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold">{service.name}</h2>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {service.description}
                </p>
              </div>
              <span className="tabular-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                {service.upstreamUrl}
              </span>
            </div>

            <div className="space-y-3">
              {service.versions.map((ver) => (
                <div
                  key={ver.id}
                  className="rounded-lg border p-4 space-y-3"
                  style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-hairline)' }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="tabular-mono text-sm font-semibold">{ver.versionTag}</span>
                      <LifecycleBadge lifecycle={ver.lifecycle} />
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                        Lifecycle:
                      </label>
                      <select
                        aria-label={`Lifecycle for ${service.slug} ${ver.versionTag}`}
                        value={ver.lifecycle}
                        onChange={(e) => onChangeLifecycle(service.id, ver.id, e.target.value as Lifecycle)}
                        className="tabular-mono text-xs px-2 py-1 rounded border"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {LIFECYCLES.map((lc) => (
                          <option key={lc} value={lc}>
                            {lc}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <ul className="space-y-1.5">
                    {ver.endpoints.map((ep) => (
                      <li key={ep.id} className="flex flex-wrap items-center gap-3 text-xs">
                        <MethodBadge method={ep.method} />
                        <span className="tabular-mono font-medium">{ep.path}</span>
                        <span style={{ color: 'var(--text-secondary)' }}>{ep.summary}</span>
                      </li>
                    ))}
                  </ul>

                  {(ver.diffAdded?.length || ver.diffRemoved?.length) && (
                    <div
                      className="pt-2 border-t text-xs flex flex-wrap items-center gap-3"
                      style={{ borderColor: 'var(--border-hairline)' }}
                    >
                      <span className="inline-flex items-center gap-1 font-medium">
                        <GitCompare className="w-3.5 h-3.5" aria-hidden="true" />
                        OpenAPI Diff vs previous:
                      </span>
                      {ver.diffAdded?.map((item) => (
                        <span key={item} className="tabular-mono" style={{ color: 'var(--status-ok)' }}>
                          + {item}
                        </span>
                      ))}
                      {ver.diffRemoved?.map((item) => (
                        <span key={item} className="tabular-mono" style={{ color: 'var(--status-error)' }}>
                          - {item}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
