import { useEffect } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import type { RequestLogItem } from '../data/types';
import { MethodBadge, StatusBadge } from './MethodBadge';

interface RequestInspectorDrawerProps {
  request: RequestLogItem | null;
  onClose: () => void;
}

export function RequestInspectorDrawer({ request, onClose }: RequestInspectorDrawerProps) {
  useEffect(() => {
    if (!request) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [request, onClose]);

  if (!request) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Request Inspector"
      className="fixed inset-0 z-50 flex justify-end"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
      onClick={onClose}
    >
      <aside
        className="glass-overlay w-full max-w-md h-full border-l p-6 overflow-y-auto shadow-2xl"
        style={{ borderColor: 'var(--border-hairline)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-base font-semibold tracking-tight">Request Inspector</h2>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {request.timestamp}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close inspector"
            onClick={onClose}
            className="p-1.5 rounded-lg border cursor-pointer"
            style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-4">
          <MethodBadge method={request.method} />
          <StatusBadge code={request.statusCode} />
          <span
            className="tabular-mono text-xs px-2 py-0.5 rounded border"
            style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
          >
            {request.latencyMs}ms · gw {request.overheadMs}ms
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
            className="rounded-lg border p-3.5 mb-5 text-xs space-y-1"
            style={{
              backgroundColor: 'var(--status-error-bg)',
              borderColor: 'var(--status-error)',
              color: 'var(--text-primary)',
            }}
          >
            <div className="font-semibold">RFC 9457 Problem Detail</div>
            <div className="tabular-mono break-all opacity-90">{request.errorType}</div>
            <div>{request.errorDetail}</div>
          </div>
        )}

        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-secondary)' }}>
          <ShieldCheck className="w-3.5 h-3.5" style={{ color: 'var(--status-ok)' }} aria-hidden="true" />
          Headers (Redacted)
        </div>
        <div
          className="rounded-lg border divide-y text-xs overflow-hidden"
          style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-hairline)' }}
        >
          {Object.entries(request.headers).map(([key, value]) => (
            <div key={key} className="flex justify-between gap-4 px-3.5 py-2.5">
              <span className="tabular-mono font-medium shrink-0">{key}</span>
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
