import { X } from 'lucide-react';
import type { RequestLogItem } from '../data/types';
import { MethodBadge, StatusBadge } from './MethodBadge';

interface RequestInspectorDrawerProps {
  request: RequestLogItem | null;
  onClose: () => void;
}

export function RequestInspectorDrawer({ request, onClose }: RequestInspectorDrawerProps) {
  if (!request) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Request Inspector"
      className="fixed inset-0 z-50 flex justify-end"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.45)' }}
      onClick={onClose}
    >
      <aside
        className="glass-overlay w-full max-w-md h-full border-l p-6 overflow-y-auto"
        style={{ borderColor: 'var(--border-hairline)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold">Request Inspector</h2>
          <button
            type="button"
            aria-label="Close inspector"
            onClick={onClose}
            className="p-1.5 rounded border cursor-pointer"
            style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <MethodBadge method={request.method} />
          <StatusBadge code={request.statusCode} />
          <span className="tabular-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
            {request.latencyMs}ms (gw {request.overheadMs}ms)
          </span>
        </div>

        <div
          className="rounded-lg border p-3 mb-5 tabular-mono text-xs break-all"
          style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-hairline)' }}
        >
          {request.path}
        </div>

        {request.errorType && (
          <div
            className="rounded-lg border p-3 mb-5 text-xs"
            style={{
              backgroundColor: 'var(--status-error-bg)',
              borderColor: 'var(--status-error)',
              color: 'var(--text-primary)',
            }}
          >
            <div className="font-semibold mb-1">RFC 9457 Problem Detail</div>
            <div className="tabular-mono mb-1">{request.errorType}</div>
            <div>{request.errorDetail}</div>
          </div>
        )}

        <h3 className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-secondary)' }}>
          Headers (Redacted)
        </h3>
        <div
          className="rounded-lg border divide-y text-xs"
          style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-hairline)' }}
        >
          {Object.entries(request.headers).map(([key, value]) => (
            <div key={key} className="flex justify-between gap-4 px-3 py-2">
              <span className="tabular-mono font-medium">{key}</span>
              <span
                className="tabular-mono break-all text-right"
                style={{ color: value === '[REDACTED]' ? 'var(--status-warn)' : 'var(--text-secondary)' }}
              >
                {value}
              </span>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
