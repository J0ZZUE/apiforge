import { useEffect, useState } from 'react';
import { Check, Copy, KeyRound, ShieldAlert, X } from 'lucide-react';
import type { OrganizationData } from '../../data/types';

interface KeysAndConsumersViewProps {
  org: OrganizationData;
  onCreateKey: (name: string, consumerId: string) => string;
  onRevokeKey: (keyId: string) => void;
}

export function KeysAndConsumersView({ org, onCreateKey, onRevokeKey }: KeysAndConsumersViewProps) {
  const [keyName, setKeyName] = useState('');
  const [consumerId, setConsumerId] = useState(org.consumers[0]?.id ?? '');
  const [revealedSecret, setRevealedSecret] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Bug fix: keep selected consumer synced when switching organizations
  useEffect(() => {
    setConsumerId(org.consumers[0]?.id ?? '');
    setRevealedSecret(null);
    setCopied(false);
  }, [org.id, org.consumers]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyName.trim() || !consumerId) {
      return;
    }
    const secret = onCreateKey(keyName.trim(), consumerId);
    setRevealedSecret(secret);
    setCopied(false);
    setKeyName('');
  };

  const handleCopy = async () => {
    if (!revealedSecret) {
      return;
    }
    try {
      await navigator.clipboard.writeText(revealedSecret);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-6">
      <section
        className="rounded-xl border p-5 space-y-4"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex items-center gap-2 text-sm font-semibold">
          <KeyRound className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
          Issue API Key (One-Time Reveal)
        </div>

        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={keyName}
            onChange={(e) => setKeyName(e.target.value)}
            placeholder="Key label (e.g. mobile-prod)"
            className="px-3 py-2 rounded-lg border text-sm bg-transparent"
            style={{ borderColor: 'var(--border-hairline)' }}
          />
          <select
            aria-label="Target consumer"
            value={consumerId}
            onChange={(e) => setConsumerId(e.target.value)}
            className="px-3 py-2 rounded-lg border text-sm"
            style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)' }}
          >
            {org.consumers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-fg)' }}
          >
            Create API Key
          </button>
        </form>

        {revealedSecret && (
          <div
            className="rounded-lg border p-3.5 text-xs space-y-2"
            style={{
              backgroundColor: 'var(--status-warn-bg)',
              borderColor: 'var(--status-warn)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-semibold" style={{ color: 'var(--status-warn)' }}>
                <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                Copy now — this secret will not be shown again
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded border cursor-pointer"
                  style={{ borderColor: 'var(--status-warn)', color: 'var(--text-primary)' }}
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button
                  type="button"
                  aria-label="Dismiss secret"
                  onClick={() => setRevealedSecret(null)}
                  className="p-1 rounded border cursor-pointer"
                  style={{ borderColor: 'var(--status-warn)', color: 'var(--text-primary)' }}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div className="tabular-mono break-all select-all">{revealedSecret}</div>
          </div>
        )}
      </section>

      <section
        className="rounded-xl border overflow-hidden"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
      >
        <div className="px-5 py-3.5 border-b text-sm font-semibold" style={{ borderColor: 'var(--border-hairline)' }}>
          API Keys ({org.apiKeys.length})
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr
                className="text-left text-xs border-b"
                style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
              >
                <th className="px-5 py-2.5 font-medium">Name</th>
                <th className="px-5 py-2.5 font-medium">Prefix</th>
                <th className="px-5 py-2.5 font-medium">Rate Limit</th>
                <th className="px-5 py-2.5 font-medium">Status</th>
                <th className="px-5 py-2.5 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {org.apiKeys.map((k) => (
                <tr key={k.id} className="table-row-interactive border-b last:border-b-0" style={{ borderColor: 'var(--border-hairline)' }}>
                  <td className="px-5 py-3 font-medium">{k.name}</td>
                  <td className="px-5 py-3 tabular-mono text-xs">af_live_{k.prefix}_••••</td>
                  <td className="px-5 py-3 tabular-mono text-xs">{k.rateLimitLabel}</td>
                  <td className="px-5 py-3">
                    <span
                      className="tabular-mono text-xs font-semibold px-2 py-0.5 rounded"
                      style={{
                        color: k.status === 'ACTIVE' ? 'var(--status-ok)' : 'var(--status-error)',
                        backgroundColor: k.status === 'ACTIVE' ? 'var(--status-ok-bg)' : 'var(--status-error-bg)',
                      }}
                    >
                      {k.status}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    {k.status === 'ACTIVE' && (
                      <button
                        type="button"
                        onClick={() => onRevokeKey(k.id)}
                        className="text-xs font-medium px-2.5 py-1 rounded-md border cursor-pointer"
                        style={{ borderColor: 'var(--status-error)', color: 'var(--status-error)' }}
                      >
                        Revoke
                      </button>
                    )}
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
