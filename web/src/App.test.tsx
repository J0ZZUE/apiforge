import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

function signInAsAcme() {
  fireEvent.click(screen.getByRole('button', { name: /Acme Payments \[DEMO\]/ }));
}

describe('App', () => {
  it('renders Auth screen with password strength meter in Register mode', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Sign in to APIForge' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Create Account' }));
    expect(screen.getByRole('heading', { name: 'Create your workspace' })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'StrongP@ss123!' } });
    expect(screen.getByText(/Password strength: Strong/)).toBeInTheDocument();
  });

  it('switches between Admin Console and Developer Portal and runs Playground scenarios', () => {
    render(<App />);
    signInAsAcme();
    expect(screen.getByRole('heading', { name: /Admin Console/ })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Developer Portal' }));
    expect(screen.getByRole('heading', { name: 'Developer Portal' })).toBeInTheDocument();

    const tryButtons = screen.getAllByRole('button', { name: 'Try it' });
    fireEvent.click(tryButtons[0]);
    expect(screen.getByText(/X-RateLimit-Remaining/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '429 Limit' }));
    fireEvent.click(tryButtons[0]);
    expect(screen.getByText(/RATE_LIMIT_EXCEEDED/)).toBeInTheDocument();
  });

  it('isolates data when switching organizations', () => {
    render(<App />);
    signInAsAcme();
    expect(screen.getByText(/234,567/)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Active organization'), { target: { value: 'org-nova' } });
    expect(screen.getByText(/84,210/)).toBeInTheDocument();
  });

  it('filters Recent Requests by status code', () => {
    render(<App />);
    signInAsAcme();
    fireEvent.click(screen.getByRole('button', { name: '5XX' }));
    expect(screen.getByText('/gw/acme/orders/v1/orders/ord_8912a')).toBeInTheDocument();
    expect(screen.queryByText('/gw/acme/orders/v1/orders?limit=20')).not.toBeInTheDocument();
  });

  it('updates version lifecycle in Services & OpenAPI', () => {
    render(<App />);
    signInAsAcme();
    fireEvent.click(screen.getByRole('button', { name: /Services & OpenAPI/ }));
    const select = screen.getByLabelText('Lifecycle for orders v2');
    fireEvent.change(select, { target: { value: 'PUBLISHED' } });
    expect((select as HTMLSelectElement).value).toBe('PUBLISHED');
  });

  it('creates an API key with one-time reveal and revokes it', () => {
    render(<App />);
    signInAsAcme();
    fireEvent.click(screen.getByRole('button', { name: /Consumers & Keys/ }));

    fireEvent.change(screen.getByPlaceholderText(/Key label/), { target: { value: 'ci-runner-key' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create API Key' }));

    expect(screen.getByText(/Copy now — this secret will not be shown again/)).toBeInTheDocument();

    const revokeButtons = screen.getAllByRole('button', { name: 'Revoke' });
    fireEvent.click(revokeButtons[0]);
    expect(screen.getAllByText('REVOKED').length).toBeGreaterThan(0);
  });

  it('toggles theme and signs out back to Auth screen', () => {
    render(<App />);
    signInAsAcme();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    fireEvent.click(screen.getByRole('button', { name: 'Switch to light mode' }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(screen.getByRole('heading', { name: 'Sign in to APIForge' })).toBeInTheDocument();
  });
});
