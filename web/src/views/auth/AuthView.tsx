import { useState } from 'react';
import {
  ArrowRight,
  Database,
  Eye,
  EyeOff,
  Lock,
  Moon,
  ShieldCheck,
  Sun,
  Zap,
} from 'lucide-react';
import type { OrganizationData } from '../../data/types';

export interface AuthSession {
  email: string;
  role: 'ORG_OWNER' | 'API_ADMIN';
  orgId: string;
}

interface AuthViewProps {
  orgs: OrganizationData[];
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onAuthenticated: (session: AuthSession) => void;
}

function getPasswordStrength(password: string): { score: number; label: string; color: string } {
  if (!password) {
    return { score: 0, label: '', color: 'var(--border-hairline)' };
  }
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score, label: 'Weak', color: 'var(--status-error)' };
  if (score === 2) return { score, label: 'Fair', color: 'var(--status-warn)' };
  if (score === 3) return { score, label: 'Good', color: 'var(--accent-primary)' };
  return { score, label: 'Strong', color: 'var(--status-ok)' };
}

export function AuthView({ orgs, theme, onToggleTheme, onAuthenticated }: AuthViewProps) {
  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [orgName, setOrgName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const strength = getPasswordStrength(password);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid work email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (mode === 'register' && orgName.trim().length < 2) {
      setError('Organization name is required.');
      return;
    }
    onAuthenticated({
      email: email.trim(),
      role: 'ORG_OWNER',
      orgId: orgs[0].id,
    });
  };

  return (
    <div className="min-h-screen auth-grid-bg relative flex flex-col overflow-hidden">
      {/* Subtle ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-32 -right-24 w-96 h-96 rounded-full blur-3xl opacity-20"
        style={{ backgroundColor: 'var(--accent-primary)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-32 -left-24 w-96 h-96 rounded-full blur-3xl opacity-15"
        style={{ backgroundColor: 'var(--status-ok)' }}
      />

      <header className="relative z-10 flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2.5">
          <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
            <defs>
              <linearGradient id="afAuthMark" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#34d399" />
              </linearGradient>
            </defs>
            <rect width="32" height="32" rx="8" fill="url(#afAuthMark)" />
            <path d="M9 16 L15 10 L21 16 L15 22 Z" fill="none" stroke="#082f49" strokeWidth="2.4" strokeLinejoin="round" />
            <circle cx="23" cy="16" r="2.6" fill="#082f49" />
          </svg>
          <span className="text-lg font-bold tracking-tight">APIForge</span>
          <span
            className="tabular-mono text-[10px] font-semibold px-2 py-0.5 rounded border"
            style={{
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-secondary)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            v1.0.0
          </span>
        </div>

        <button
          type="button"
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={onToggleTheme}
          className="p-2 rounded-lg border cursor-pointer"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-5 py-8">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Auth Card */}
          <section
            className="lg:col-span-6 glass-overlay animate-fade-up rounded-2xl border p-7 sm:p-8 shadow-2xl flex flex-col justify-between"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold tracking-tight mb-1.5">
                  {mode === 'signin' ? 'Sign in to APIForge' : 'Create your workspace'}
                </h1>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {mode === 'signin'
                    ? 'Manage multi-tenant APIs, rate limits, OpenAPI contracts, and redacted telemetry.'
                    : 'Provision an isolated organization protected by PostgreSQL 18 RLS.'}
                </p>
              </div>

              <div
                className="grid grid-cols-2 p-1 rounded-xl border"
                style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-elevated)' }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setError(null);
                  }}
                  className="py-2 rounded-lg text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: mode === 'signin' ? 'var(--bg-surface)' : 'transparent',
                    color: mode === 'signin' ? 'var(--text-primary)' : 'var(--text-secondary)',
                  }}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError(null);
                  }}
                  className="py-2 rounded-lg text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: mode === 'register' ? 'var(--bg-surface)' : 'transparent',
                    color: mode === 'register' ? 'var(--text-primary)' : 'var(--text-secondary)',
                  }}
                >
                  Create Account
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === 'register' && (
                  <div className="space-y-1.5">
                    <label htmlFor="auth-org" className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                      Organization Name
                    </label>
                    <input
                      id="auth-org"
                      type="text"
                      value={orgName}
                      onChange={(e) => setOrgName(e.target.value)}
                      placeholder="Acme Payments"
                      className="w-full px-3.5 py-2.5 rounded-xl border text-sm bg-transparent"
                      style={{ borderColor: 'var(--border-hairline)' }}
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <label htmlFor="auth-email" className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                    Work Email
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@acme.example"
                    className="w-full px-3.5 py-2.5 rounded-xl border text-sm bg-transparent"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="auth-password" className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full px-3.5 py-2.5 pr-10 rounded-xl border text-sm bg-transparent tabular-mono"
                      style={{ borderColor: 'var(--border-hairline)' }}
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded cursor-pointer"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {mode === 'register' && password.length > 0 && (
                    <div className="space-y-1 pt-1">
                      <div className="grid grid-cols-4 gap-1.5">
                        {[1, 2, 3, 4].map((level) => (
                          <div
                            key={level}
                            className="h-1 rounded-full"
                            style={{
                              backgroundColor: level <= strength.score ? strength.color : 'var(--border-hairline)',
                            }}
                          />
                        ))}
                      </div>
                      <div className="text-[11px] font-medium" style={{ color: strength.color }}>
                        Password strength: {strength.label}
                      </div>
                    </div>
                  )}
                </div>

                {error && (
                  <p className="text-xs font-medium" style={{ color: 'var(--status-error)' }}>
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-fg)' }}
                >
                  {mode === 'signin' ? 'Sign In' : 'Create Workspace'}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>
            </div>

            <div className="pt-6 mt-6 border-t space-y-2.5" style={{ borderColor: 'var(--border-hairline)' }}>
              <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Demo Quick Access (Synthetic Data)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onAuthenticated({
                      email: 'owner@acme.example',
                      role: 'ORG_OWNER',
                      orgId: orgs[0].id,
                    })
                  }
                  className="card-interactive px-3 py-2.5 rounded-xl border text-left cursor-pointer"
                  style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-hairline)' }}
                >
                  <div className="text-xs font-semibold">{orgs[0].name}</div>
                  <div className="tabular-mono text-[10px]" style={{ color: 'var(--accent-primary)' }}>
                    ORG_OWNER · Health A (92)
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAuthenticated({
                      email: 'admin@nova.example',
                      role: 'API_ADMIN',
                      orgId: orgs[1].id,
                    })
                  }
                  className="card-interactive px-3 py-2.5 rounded-xl border text-left cursor-pointer"
                  style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-hairline)' }}
                >
                  <div className="text-xs font-semibold">{orgs[1].name}</div>
                  <div className="tabular-mono text-[10px]" style={{ color: 'var(--status-ok)' }}>
                    API_ADMIN · Health B (86)
                  </div>
                </button>
              </div>
            </div>
          </section>

          {/* Right: Security & Architecture Card */}
          <aside
            className="lg:col-span-6 animate-fade-up rounded-2xl border p-7 sm:p-8 flex flex-col justify-between"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
          >
            <div className="space-y-5">
              <div
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-medium"
                style={{
                  borderColor: 'var(--status-ok)',
                  backgroundColor: 'var(--status-ok-bg)',
                  color: 'var(--status-ok)',
                }}
              >
                <span className="w-1.5 h-1.5 rounded-full animate-pulse-dot" style={{ backgroundColor: 'var(--status-ok)' }} />
                Zero-Trust API Governance
              </div>

              <h2 className="text-2xl font-bold tracking-tight leading-snug">
                Built for multi-tenant isolation, low latency, and zero leaked secrets.
              </h2>

              <div className="grid grid-cols-1 gap-3 pt-1">
                <FeatureRow
                  icon={<Lock className="w-4 h-4" />}
                  title="RS256 JWT + Argon2id + Family Rotation"
                  detail="Short-lived access tokens with automatic session family revocation on reuse."
                />
                <FeatureRow
                  icon={<Database className="w-4 h-4" />}
                  title="PostgreSQL 18 FORCE RLS"
                  detail="Application role runs with NOBYPASSRLS scoped by app.current_org_id."
                />
                <FeatureRow
                  icon={<Zap className="w-4 h-4" />}
                  title="Valkey 8 Atomic Lua & Pub/Sub"
                  detail="Sliding Window rate limits, quotas, and < 2s global key revocation."
                />
                <FeatureRow
                  icon={<ShieldCheck className="w-4 h-4" />}
                  title="Anti-SSRF & Mandatory Secret Redaction"
                  detail="Blocks private/metadata IPs and scrubs sensitive headers before logs."
                />
              </div>
            </div>

            <div
              className="mt-6 rounded-xl border p-4 tabular-mono text-[11px] flex flex-wrap items-center justify-between gap-2"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
            >
              <span>Java 25 LTS · Spring Boot 4.2</span>
              <span style={{ color: 'var(--status-ok)' }}>p95 &lt; 15ms SLO</span>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

function FeatureRow({
  icon,
  title,
  detail,
}: {
  icon: React.ReactNode;
  title: string;
  detail: string;
}) {
  return (
    <div
      className="flex items-start gap-3 rounded-xl border p-3.5"
      style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-hairline)' }}
    >
      <span
        className="p-2 rounded-lg shrink-0"
        style={{ backgroundColor: 'var(--accent-primary-bg)', color: 'var(--accent-primary)' }}
      >
        {icon}
      </span>
      <div>
        <div className="text-sm font-semibold">{title}</div>
        <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
          {detail}
        </div>
      </div>
    </div>
  );
}
