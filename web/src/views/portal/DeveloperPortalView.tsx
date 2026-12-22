import { useState } from 'react';
import { Check, Copy, Play } from 'lucide-react';
import type { OrganizationData } from '../../data/types';
import { LifecycleBadge, MethodBadge } from '../../components/MethodBadge';

type Scenario = '200' | '429' | '401';

export function DeveloperPortalView({ org }: { org: OrganizationData }) {
  const publishedServices = org.services
    .map((s) => ({
      ...s,
      versions: s.versions.filter((v) => v.lifecycle === 'PUBLISHED' || v.lifecycle === 'DEPRECATED'),
    }))
    .filter((s) => s.versions.length > 0);

  const [scenario, setScenario] = useState<Scenario>('200');
  const [playgroundOutput, setPlaygroundOutput] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const runPlayground = (serviceSlug: string, versionTag: string, method: string, path: string) => {
    const reqId = `019412ff-${Math.floor(1000 + Math.random() * 9000)}-demo`;
    const body =
      scenario === '200'
        ? {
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
          }
        : scenario === '429'
          ? {
              simulated: true,
              type: 'https://apiforge.dev/problems/rate-limit-exceeded',
              title: 'Too Many Requests',
              status: 429,
              detail: 'Limit exceeded: RATE_LIMIT_EXCEEDED',
              requestId: reqId,
              headers: {
                'X-RateLimit-Limit': '120',
                'X-RateLimit-Remaining': '0',
                'Retry-After': '14',
              },
            }
          : {
              simulated: true,
              type: 'https://apiforge.dev/problems/unauthorized',
              title: 'Unauthorized',
              status: 401,
              detail: 'Invalid, expired, or revoked API key',
              requestId: reqId,
            };

    setPlaygroundOutput(JSON.stringify(body, null, 2));
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!playgroundOutput) {
      return;
    }
    try {
      await navigator.clipboard.writeText(playgroundOutput);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div
        className="rounded-xl border p-6 flex flex-wrap items-center justify-between gap-4"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
      >
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--accent-primary)' }}>
            Developer Portal
          </div>
          <h2 className="text-xl font-semibold tracking-tight mb-1">{org.name} — Published API Catalog</h2>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Only PUBLISHED and DEPRECATED versions are exposed here. DRAFT and RETIRED versions remain hidden.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
            Playground scenario:
          </span>
          {(['200', '429', '401'] as Scenario[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setScenario(s)}
              className="tabular-mono px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer"
              style={{
                borderColor: scenario === s ? 'var(--accent-primary)' : 'var(--border-hairline)',
                backgroundColor: scenario === s ? 'var(--accent-primary-bg)' : 'transparent',
                color: scenario === s ? 'var(--accent-primary)' : 'var(--text-secondary)',
              }}
            >
              {s === '200' ? '200 OK' : s === '429' ? '429 Limit' : '401 Revoked'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {publishedServices.length === 0 ? (
            <div
              className="rounded-xl border p-8 text-center text-sm"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
            >
              No published APIs available for this organization.
            </div>
          ) : (
            publishedServices.map((svc) => (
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
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-xs"
                        style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-hairline)' }}
                      >
                        <div className="flex flex-wrap items-center gap-2.5">
                          <MethodBadge method={ep.method} />
                          <span className="tabular-mono font-medium">{ep.path}</span>
                          <span
                            className="tabular-mono text-[10px] px-1.5 py-0.5 rounded border"
                            style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
                          >
                            {ep.requiredScope}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => runPlayground(svc.slug, ver.versionTag, ep.method, ep.path)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border font-semibold cursor-pointer"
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
            ))
          )}
        </div>

        <aside className="space-y-4">
          <section
            className="rounded-xl border p-5 space-y-3"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">API Playground Output</h3>
              {playgroundOutput && (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 text-[11px] px-2 py-1 rounded border cursor-pointer"
                  style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
                >
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              )}
            </div>
            <pre
              className="tabular-mono text-[11px] rounded-lg border p-3.5 overflow-x-auto min-h-[180px]"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            >
              {playgroundOutput ?? '// Pick a scenario (200 / 429 / 401) and click "Try it".'}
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
                  className="text-xs rounded-lg border px-3 py-2 flex items-center justify-between"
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
