import { useState } from 'react';
import { Activity, AlertTriangle, Gauge, Search, Server, TrendingUp } from 'lucide-react';
import type { OrganizationData, RequestLogItem } from '../../data/types';
import { MethodBadge, StatusBadge } from '../../components/MethodBadge';

interface DashboardViewProps {
  org: OrganizationData;
  onInspectRequest: (request: RequestLogItem) => void;
}

type StatusFilter = 'ALL' | '2XX' | '4XX' | '5XX';

export function DashboardView({ org, onInspectRequest }: DashboardViewProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');

  const endpointCount = org.services.reduce(
    (sum, s) => sum + s.versions.reduce((vSum, v) => vSum + v.endpoints.length, 0),
    0
  );
  const issueCount = org.recentRequests.filter((r) => r.statusCode >= 400).length;

  const filteredRequests = org.recentRequests.filter((req) => {
    const matchesQuery =
      query.trim() === '' ||
      req.path.toLowerCase().includes(query.trim().toLowerCase()) ||
      req.method.toLowerCase().includes(query.trim().toLowerCase());
    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === '2XX' && req.statusCode >= 200 && req.statusCode < 300) ||
      (statusFilter === '4XX' && req.statusCode >= 400 && req.statusCode < 500) ||
      (statusFilter === '5XX' && req.statusCode >= 500);
    return matchesQuery && matchesStatus;
  });

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference * (1 - org.healthScore.overall / 100);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          icon={<Activity className="w-4 h-4" />}
          label="Total Requests"
          value={org.totalRequests.toLocaleString()}
          badge="+12.4%"
          accent="var(--accent-primary)"
          accentBg="var(--accent-primary-bg)"
          sparkPoints="0,20 18,16 36,18 54,10 72,12 90,6 108,8"
        />
        <KpiCard
          icon={<Gauge className="w-4 h-4" />}
          label="Requests / min"
          value={org.requestsPerMin.toString()}
          badge="Live"
          accent="var(--status-info)"
          accentBg="var(--status-info-bg)"
          sparkPoints="0,18 18,14 36,15 54,12 72,11 90,9 108,10"
        />
        <KpiCard
          icon={<Server className="w-4 h-4" />}
          label="Active Endpoints"
          value={endpointCount.toString()}
          badge={`${org.services.length} svcs`}
          accent="var(--status-warn)"
          accentBg="var(--status-warn-bg)"
          sparkPoints="0,16 18,16 36,14 54,14 72,10 90,10 108,8"
        />
        <KpiCard
          icon={<AlertTriangle className="w-4 h-4" />}
          label="Gateway p95 Overhead"
          value={`${org.p95OverheadMs} ms`}
          badge="SLO < 15ms"
          accent="var(--status-ok)"
          accentBg="var(--status-ok-bg)"
          sparkPoints="0,12 18,10 36,13 54,9 72,11 90,7 108,8"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <section
          className="lg:col-span-2 rounded-xl border p-5 space-y-5"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative w-20 h-20 shrink-0">
                <svg viewBox="0 0 84 84" className="w-20 h-20 -rotate-90" aria-hidden="true">
                  <circle cx="42" cy="42" r={radius} fill="none" stroke="var(--border-hairline)" strokeWidth="7" />
                  <circle
                    cx="42"
                    cy="42"
                    r={radius}
                    fill="none"
                    stroke="var(--status-ok)"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeOffset}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center tabular-mono">
                  <span className="text-xl font-bold leading-none" style={{ color: 'var(--status-ok)' }}>
                    {org.healthScore.grade}
                  </span>
                  <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    {org.healthScore.overall}
                  </span>
                </div>
              </div>

              <div>
                <h2 className="text-base font-semibold tracking-tight">API Health Score</h2>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Deterministic composite: 35% OpenAPI Design · 35% Security · 30% Performance
                </p>
              </div>
            </div>

            <span
              className="tabular-mono text-xs font-semibold px-3 py-1.5 rounded-lg border"
              style={{
                borderColor: issueCount > 0 ? 'var(--status-error)' : 'var(--status-ok)',
                backgroundColor: issueCount > 0 ? 'var(--status-error-bg)' : 'var(--status-ok-bg)',
                color: issueCount > 0 ? 'var(--status-error)' : 'var(--status-ok)',
              }}
            >
              {issueCount} Active Issues
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <ScoreBar label="Design" value={org.healthScore.design} color="var(--accent-primary)" />
            <ScoreBar label="Security" value={org.healthScore.security} color="var(--status-ok)" />
            <ScoreBar label="Performance" value={org.healthScore.performance} color="var(--status-info)" />
          </div>
        </section>

        <section
          className="rounded-xl border p-5 flex flex-col justify-between"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-sm font-semibold">Traffic Trend (24h)</h2>
              <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                Gateway throughput pattern
              </p>
            </div>
            <TrendingUp className="w-4 h-4" style={{ color: 'var(--status-ok)' }} aria-hidden="true" />
          </div>
          <svg viewBox="0 0 260 96" className="w-full h-24" aria-label="24 hour traffic chart">
            <defs>
              <linearGradient id="trafficFill" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.28" />
                <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0,78 L28,66 L56,70 L84,48 L112,52 L140,34 L168,40 L196,24 L224,29 L260,16 L260,96 L0,96 Z"
              fill="url(#trafficFill)"
            />
            <polyline
              fill="none"
              stroke="var(--accent-primary)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              points="0,78 28,66 56,70 84,48 112,52 140,34 168,40 196,24 224,29 260,16"
            />
          </svg>
          <div className="flex justify-between tabular-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
            <span>00:00</span>
            <span>08:00</span>
            <span>16:00</span>
            <span>24:00</span>
          </div>
        </section>
      </div>

      <section
        className="rounded-xl border overflow-hidden"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
      >
        <div
          className="px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div>
            <h2 className="text-sm font-semibold">Recent Requests</h2>
            <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              Click any row to open the redacted Request Inspector Drawer
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs"
              style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-elevated)' }}
            >
              <Search className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
              <input
                type="text"
                aria-label="Filter requests"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter path..."
                className="bg-transparent outline-none w-36 text-xs"
              />
            </div>

            {(['ALL', '2XX', '4XX', '5XX'] as StatusFilter[]).map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setStatusFilter(filter)}
                className="tabular-mono px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer"
                style={{
                  borderColor: statusFilter === filter ? 'var(--accent-primary)' : 'var(--border-hairline)',
                  backgroundColor: statusFilter === filter ? 'var(--accent-primary-bg)' : 'transparent',
                  color: statusFilter === filter ? 'var(--accent-primary)' : 'var(--text-secondary)',
                }}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr
                className="text-left text-[11px] uppercase tracking-wider border-b"
                style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-muted)' }}
              >
                <th className="px-5 py-2.5 font-semibold">Method</th>
                <th className="px-5 py-2.5 font-semibold">Status</th>
                <th className="px-5 py-2.5 font-semibold">Path</th>
                <th className="px-5 py-2.5 font-semibold">Latency</th>
                <th className="px-5 py-2.5 font-semibold">Threat</th>
              </tr>
            </thead>
            <tbody>
              {filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-xs" style={{ color: 'var(--text-secondary)' }}>
                    No requests match the current filter.
                  </td>
                </tr>
              ) : (
                filteredRequests.map((req) => (
                  <tr
                    key={req.id}
                    onClick={() => onInspectRequest(req)}
                    className="table-row-interactive border-b last:border-b-0 cursor-pointer"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    <td className="px-5 py-3"><MethodBadge method={req.method} /></td>
                    <td className="px-5 py-3"><StatusBadge code={req.statusCode} /></td>
                    <td className="px-5 py-3 tabular-mono text-xs">{req.path}</td>
                    <td className="px-5 py-3 tabular-mono text-xs">{req.latencyMs}ms</td>
                    <td
                      className="px-5 py-3 tabular-mono text-xs font-semibold"
                      style={{
                        color:
                          req.threat === 'HIGH'
                            ? 'var(--status-error)'
                            : req.threat === 'MEDIUM'
                              ? 'var(--status-warn)'
                              : 'var(--text-muted)',
                      }}
                    >
                      {req.threat}
                    </td>
                  </tr>
                ))
              )}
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
  badge,
  accent,
  accentBg,
  sparkPoints,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  badge: string;
  accent: string;
  accentBg: string;
  sparkPoints: string;
}) {
  return (
    <div
      className="card-interactive rounded-xl border p-4 space-y-3"
      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
          {label}
        </span>
        <span
          className="p-1.5 rounded-lg"
          style={{ backgroundColor: accentBg, color: accent }}
        >
          {icon}
        </span>
      </div>

      <div className="flex items-end justify-between gap-2">
        <div>
          <div className="tabular-mono text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            {value}
          </div>
          <span
            className="tabular-mono inline-block mt-1 text-[10px] font-semibold px-1.5 py-0.5 rounded"
            style={{ backgroundColor: accentBg, color: accent }}
          >
            {badge}
          </span>
        </div>
        <svg viewBox="0 0 108 24" className="w-20 h-6 shrink-0" aria-hidden="true">
          <polyline fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={sparkPoints} />
        </svg>
      </div>
    </div>
  );
}

function ScoreBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div
      className="rounded-lg border px-3.5 py-3 space-y-2"
      style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-hairline)' }}
    >
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium">{label}</span>
        <span className="tabular-mono font-semibold" style={{ color }}>
          {value}/100
        </span>
      </div>
      <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: 'var(--border-hairline)' }}>
        <div className="h-full rounded-full" style={{ width: `${value}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}
