import { Activity, AlertTriangle, Gauge, Server } from 'lucide-react';
import type { OrganizationData, RequestLogItem } from '../../data/types';
import { MethodBadge, StatusBadge } from '../../components/MethodBadge';

interface DashboardViewProps {
  org: OrganizationData;
  onInspectRequest: (request: RequestLogItem) => void;
}

export function DashboardView({ org, onInspectRequest }: DashboardViewProps) {
  const endpointCount = org.services.reduce(
    (sum, s) => sum + s.versions.reduce((vSum, v) => vSum + v.endpoints.length, 0),
    0
  );
  const issueCount = org.recentRequests.filter((r) => r.statusCode >= 400).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={<Activity className="w-4 h-4" />} label="Total Requests" value={org.totalRequests.toLocaleString()} />
        <KpiCard icon={<Gauge className="w-4 h-4" />} label="Requests / min" value={org.requestsPerMin.toString()} />
        <KpiCard icon={<Server className="w-4 h-4" />} label="Total Endpoints" value={endpointCount.toString()} />
        <KpiCard
          icon={<AlertTriangle className="w-4 h-4" />}
          label="Gateway p95 Overhead"
          value={`${org.p95OverheadMs} ms`}
          accent="var(--status-ok)"
        />
      </div>

      <section
        className="rounded-xl border p-5"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-4">
            <div
              className="tabular-mono w-14 h-14 rounded-xl border flex flex-col items-center justify-center font-bold"
              style={{
                borderColor: 'var(--status-ok)',
                backgroundColor: 'var(--status-ok-bg)',
                color: 'var(--status-ok)',
              }}
            >
              <span className="text-xl leading-none">{org.healthScore.grade}</span>
              <span className="text-[11px]">{org.healthScore.overall}</span>
            </div>
            <div>
              <h2 className="text-base font-semibold">API Health Score</h2>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                35% OpenAPI Design · 35% Security · 30% Performance
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span
              className="tabular-mono px-2.5 py-1 rounded-md border"
              style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-elevated)' }}
            >
              Issues: <strong>{issueCount}</strong>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <ScorePill label="Design" value={org.healthScore.design} />
          <ScorePill label="Security" value={org.healthScore.security} />
          <ScorePill label="Performance" value={org.healthScore.performance} />
        </div>
      </section>

      <section
        className="rounded-xl border overflow-hidden"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
      >
        <div
          className="px-5 py-3.5 border-b flex items-center justify-between"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <h2 className="text-sm font-semibold">Recent Requests</h2>
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Click a row to inspect redacted headers
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr
                className="text-left text-xs border-b"
                style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
              >
                <th className="px-5 py-2.5 font-medium">Method</th>
                <th className="px-5 py-2.5 font-medium">Status</th>
                <th className="px-5 py-2.5 font-medium">Path</th>
                <th className="px-5 py-2.5 font-medium">Latency</th>
                <th className="px-5 py-2.5 font-medium">Threat</th>
              </tr>
            </thead>
            <tbody>
              {org.recentRequests.map((req) => (
                <tr
                  key={req.id}
                  onClick={() => onInspectRequest(req)}
                  className="border-b last:border-b-0 cursor-pointer"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  <td className="px-5 py-3"><MethodBadge method={req.method} /></td>
                  <td className="px-5 py-3"><StatusBadge code={req.statusCode} /></td>
                  <td className="px-5 py-3 tabular-mono text-xs">{req.path}</td>
                  <td className="px-5 py-3 tabular-mono text-xs">{req.latencyMs}ms</td>
                  <td
                    className="px-5 py-3 tabular-mono text-xs font-medium"
                    style={{
                      color:
                        req.threat === 'HIGH'
                          ? 'var(--status-error)'
                          : req.threat === 'MEDIUM'
                            ? 'var(--status-warn)'
                            : 'var(--text-secondary)',
                    }}
                  >
                    {req.threat}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function KpiCard({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <div
      className="rounded-xl border p-4"
      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
    >
      <div className="flex items-center justify-between text-xs mb-2" style={{ color: 'var(--text-secondary)' }}>
        <span>{label}</span>
        {icon}
      </div>
      <div className="tabular-mono text-2xl font-semibold" style={{ color: accent ?? 'var(--text-primary)' }}>
        {value}
      </div>
    </div>
  );
}

function ScorePill({ label, value }: { label: string; value: number }) {
  return (
    <div
      className="rounded-lg border px-4 py-3 flex items-center justify-between"
      style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-hairline)' }}
    >
      <span className="text-sm">{label}</span>
      <span className="tabular-mono text-sm font-semibold" style={{ color: 'var(--status-ok)' }}>
        {value}/100
      </span>
    </div>
  );
}
