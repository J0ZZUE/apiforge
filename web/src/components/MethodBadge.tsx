import type { HttpMethod, Lifecycle } from '../data/types';

export function MethodBadge({ method }: { method: HttpMethod }) {
  const styles: Record<HttpMethod, { color: string; bg: string }> = {
    GET: { color: 'var(--status-ok)', bg: 'var(--status-ok-bg)' },
    POST: { color: 'var(--status-info)', bg: 'var(--status-info-bg)' },
    PUT: { color: 'var(--status-warn)', bg: 'var(--status-warn-bg)' },
    DELETE: { color: 'var(--status-error)', bg: 'var(--status-error-bg)' },
  };
  const s = styles[method];
  return (
    <span
      className="tabular-mono inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold"
      style={{ color: s.color, backgroundColor: s.bg }}
    >
      {method}
    </span>
  );
}

export function StatusBadge({ code }: { code: number }) {
  const isError = code >= 500;
  const isWarn = code >= 400 && code < 500;
  const color = isError ? 'var(--status-error)' : isWarn ? 'var(--status-warn)' : 'var(--status-ok)';
  const bg = isError ? 'var(--status-error-bg)' : isWarn ? 'var(--status-warn-bg)' : 'var(--status-ok-bg)';
  return (
    <span
      className="tabular-mono inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold"
      style={{ color, backgroundColor: bg }}
    >
      {code}
    </span>
  );
}

export function LifecycleBadge({ lifecycle }: { lifecycle: Lifecycle }) {
  const color =
    lifecycle === 'PUBLISHED'
      ? 'var(--status-ok)'
      : lifecycle === 'DEPRECATED'
        ? 'var(--status-warn)'
        : lifecycle === 'RETIRED'
          ? 'var(--status-error)'
          : 'var(--text-secondary)';
  const bg =
    lifecycle === 'PUBLISHED'
      ? 'var(--status-ok-bg)'
      : lifecycle === 'DEPRECATED'
        ? 'var(--status-warn-bg)'
        : lifecycle === 'RETIRED'
          ? 'var(--status-error-bg)'
          : 'var(--bg-elevated)';
  return (
    <span
      className="tabular-mono inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
      style={{ color, backgroundColor: bg }}
    >
      {lifecycle}
    </span>
  );
}
