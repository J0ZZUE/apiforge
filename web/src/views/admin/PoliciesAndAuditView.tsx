import type { OrganizationData } from '../../data/types';

export function PoliciesAndAuditView({ org }: { org: OrganizationData }) {
  return (
    <div className="space-y-6">
      <section
        className="rounded-xl border p-5 space-y-4"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
      >
        <h2 className="text-sm font-semibold">Rate Limit & Quota Policies</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {org.policies.map((p) => (
            <div
              key={p.id}
              className="rounded-lg border p-4 space-y-2"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-hairline)' }}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{p.name}</span>
                <span className="tabular-mono text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  {p.type}
                </span>
              </div>
              <div className="tabular-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                {p.rule}
              </div>
              <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: 'var(--border-hairline)' }}>
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${p.usagePct}%`,
                    backgroundColor: p.usagePct >= 85 ? 'var(--status-warn)' : 'var(--accent-primary)',
                  }}
                />
              </div>
              <div className="tabular-mono text-[11px] text-right" style={{ color: 'var(--text-secondary)' }}>
                {p.usagePct}% utilized
              </div>
            </div>
          ))}
        </div>
      </section>

      <section
        className="rounded-xl border overflow-hidden"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
      >
        <div className="px-5 py-3.5 border-b text-sm font-semibold" style={{ borderColor: 'var(--border-hairline)' }}>
          Audit Log (Redacted)
        </div>
        <div className="divide-y text-xs" style={{ borderColor: 'var(--border-hairline)' }}>
          {org.auditLogs.map((a) => (
            <div key={a.id} className="px-5 py-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="tabular-mono font-semibold" style={{ color: 'var(--accent-primary)' }}>
                  {a.action}
                </span>
                <span className="tabular-mono">{a.resource}</span>
              </div>
              <div className="flex items-center gap-3" style={{ color: 'var(--text-secondary)' }}>
                <span>{a.actor}</span>
                <span className="tabular-mono">{a.timestamp}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
