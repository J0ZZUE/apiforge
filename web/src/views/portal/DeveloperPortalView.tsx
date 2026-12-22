import { useState } from 'react';
import { Play } from 'lucide-react';
import type { OrganizationData } from '../../data/types';
import { LifecycleBadge, MethodBadge } from '../../components/MethodBadge';

export function DeveloperPortalView({ org }: { org: OrganizationData }) {
  const publishedServices = org.services
    .map((s) => ({
      ...s,
      versions: s.versions.filter((v) => v.lifecycle === 'PUBLISHED' || v.lifecycle === 'DEPRECATED'),
    }))
    .filter((s) => s.versions.length > 0);

  const [playgroundOutput, setPlaygroundOutput] = useState<string | null>(null);

  const runPlayground = (serviceSlug: string, versionTag: string, method: string, path: string) => {
    const reqId = `019412ff-${Math.floor(1000 + Math.random() * 9000)}-demo`;
    setPlaygroundOutput(
      JSON.stringify(
        {
          simulated: true,
          request: `${method} /gw/${org.slug}/${serviceSlug}/${versionTag}${path}`,
          status: 200,
          headers: {
            'X-Request-Id': reqId,
            'X-API-Key': '[REDACTED]',
            'X-RateLimit-Limit': '120',
            'X-RateLimit-Remaining': '119',
            'X-RateLimit-Reset': '60',
          },
        },
        null,
        2
      )
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-base font-semibold">Published API Catalog — {org.name}</h2>
          {publishedServices.map((svc) => (
            <section
              key={svc.id}
              className="rounded-xl border p-5 space-y-3"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
            >
              <div>
                <h3 className="text-sm font-semibold">{svc.name}</h3>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {svc.description}
                </p>
              </div>
              {svc.versions.map((ver) => (
                <div key={ver.id} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="tabular-mono text-xs font-semibold">{ver.versionTag}</span>
                    <LifecycleBadge lifecycle={ver.lifecycle} />
                  </div>
                  {ver.endpoints.map((ep) => (
                    <div
                      key={ep.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs"
                      style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-hairline)' }}
                    >
                      <div className="flex items-center gap-2">
                        <MethodBadge method={ep.method} />
                        <span className="tabular-mono font-medium">{ep.path}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => runPlayground(svc.slug, ver.versionTag, ep.method, ep.path)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border font-medium cursor-pointer"
                        style={{ borderColor: 'var(--accent-primary)', color: 'var(--accent-primary)' }}
                      >
                        <Play className="w-3 h-3" aria-hidden="true" />
                        Try it
                      </button>
                    </div>
                  ))}
                </div>
              ))}
            </section>
          ))}
        </div>

        <aside className="space-y-4">
          <section
            className="rounded-xl border p-5 space-y-3"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
          >
            <h3 className="text-sm font-semibold">API Playground Output</h3>
            <pre
              className="tabular-mono text-[11px] rounded-lg border p-3 overflow-x-auto min-h-[140px]"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            >
              {playgroundOutput ?? '// Click "Try it" on any endpoint to simulate a gateway call.'}
            </pre>
          </section>

          <section
            className="rounded-xl border p-5 space-y-2"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
          >
            <h3 className="text-sm font-semibold">My Active Credentials</h3>
            {org.apiKeys
              .filter((k) => k.status === 'ACTIVE')
              .map((k) => (
                <div
                  key={k.id}
                  className="text-xs rounded border px-3 py-2 flex items-center justify-between"
                  style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-hairline)' }}
                >
                  <span className="font-medium">{k.name}</span>
                  <span className="tabular-mono" style={{ color: 'var(--text-secondary)' }}>
                    {k.prefix}
                  </span>
                </div>
              ))}
          </section>
        </aside>
      </div>
    </div>
  );
}
