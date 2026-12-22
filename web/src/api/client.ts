export interface ProblemDetail {
  type?: string;
  title?: string;
  status: number;
  detail?: string;
  requestId?: string;
}

const API_BASE = import.meta.env.VITE_CONTROL_API_URL ?? '/api/v1';

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    const problem = (await response.json().catch(() => ({
      status: response.status,
      title: response.statusText,
    }))) as ProblemDetail;
    throw new Error(problem.detail ?? problem.title ?? `HTTP ${response.status}`);
  }

  return (await response.json()) as T;
}
