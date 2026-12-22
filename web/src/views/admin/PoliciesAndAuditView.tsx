import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import type { OrganizationData } from '../../data/types';

interface PoliciesAndAuditViewProps {
  org: OrganizationData;
  onAddPolicy: (name: string, type: 'RATE_LIMIT' | 'QUOTA', rule: string) => void;
}

export function PoliciesAndAuditView({ org, onAddPolicy }: PoliciesAndAuditViewProps) {
  const [policyName, setPolicyName] = useState('');
  const [policyType, setPolicyType] = useState<'RATE_LIMIT' | 'QUOTA'>('RATE_LIMIT');
  const [policyRule, setPolicyRule] = useState('60 req / 60s');
  const [auditQuery, setAuditQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!policyName.trim() || !policyRule.trim()) {
      return;
    }
    onAddPolicy(policyName.trim(), policyType, policyRule.trim());
    setPolicyName('');
  };

  const filteredLogs = org.auditLogs.filter(
    (a) =>
      auditQuery.trim() === '' ||
      a.action.toLowerCase().includes(auditQuery.trim().toLowerCase()) ||
      a.resource.toLowerCase().includes(auditQuery.trim().toLowerCase())
  );

  return (
    <div className="space-y-6">
      <section
        className="rounded-xl border p-5 space-y-4"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Plus className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
          Create Rate Limit / Quota Policy
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            value={policyName}
            onChange={(e) => setPolicyName(e.target.value)}
            placeholder="Policy name"
            className="px-3 py-2 rounded-lg border text-sm bg-transparent"
            style={{ borderColor: 'var(--border-hairline)' }}
          />
          <select
            value={policyType}
            onChange={(e) => setPolicyType(e.target.value as 'RATE_LIMIT' | 'QUOTA')}
            className="px-3 py-2 rounded-lg border text-sm"
            style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)' }}
          >
            <option value="RATE_LIMIT">RATE_LIMIT</option>
            <option value="QUOTA">QUOTA</option>
          </select>
          <input
            type="text"
            value={policyRule}
            onChange={(e) => setPolicyRule(e.target.value)}
            placeholder="120 req / 60s"
            className="px-3 py-2 rounded-lg border text-sm bg-transparent tabular-mono"
            style={{ borderColor: 'var(--border-hairline)' }}
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-fg)' }}
          >
            Add Policy
          </button>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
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
        <div
          className="px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-2"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <span className="text-sm font-semibold">Audit Log (Redacted)</span>
          <div
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs"
            style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-elevated)' }}
          >
            <Search className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
            <input
              type="text"
              value={auditQuery}
              onChange={(e) => setAuditQuery(e.target.value)}
              placeholder="Search action or resource..."
              className="bg-transparent outline-none w-44 text-xs"
            />
          </div>
        </div>
        <div className="divide-y text-xs" style={{ borderColor: 'var(--border-hairline)' }}>
          {filteredLogs.map((a) => (
            <div key={a.id} className="table-row-interactive px-5 py-3 flex flex-wrap items-center justify-between gap-2">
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
