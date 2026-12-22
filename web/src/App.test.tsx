import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('switches between Admin Console and Developer Portal and runs Playground', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /Admin Console/ })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Developer Portal' }));
    expect(screen.getByRole('heading', { name: 'Developer Portal' })).toBeInTheDocument();

    const tryButtons = screen.getAllByRole('button', { name: 'Try it' });
    fireEvent.click(tryButtons[0]);
    expect(screen.getByText(/X-RateLimit-Remaining/)).toBeInTheDocument();
  });

  it('isolates data when switching organizations', () => {
    render(<App />);
    expect(screen.getByText(/234,567/)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Active organization'), { target: { value: 'org-nova' } });
    expect(screen.getByText(/84,210/)).toBeInTheDocument();
  });

  it('filters Recent Requests by status code', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: '5XX' }));
    expect(screen.getByText('/gw/acme/orders/v1/orders/ord_8912a')).toBeInTheDocument();
    expect(screen.queryByText('/gw/acme/orders/v1/orders?limit=20')).not.toBeInTheDocument();
  });

  it('updates version lifecycle in Services & OpenAPI', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Services & OpenAPI/ }));
    const select = screen.getByLabelText('Lifecycle for orders v2');
    fireEvent.change(select, { target: { value: 'PUBLISHED' } });
    expect((select as HTMLSelectElement).value).toBe('PUBLISHED');
  });

  it('opens and closes Command Palette', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: '⌘K' }));
    expect(screen.getByRole('dialog', { name: 'Command Palette' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Close command palette' }));
    expect(screen.queryByRole('dialog', { name: 'Command Palette' })).not.toBeInTheDocument();
  });

  it('creates an API key with one-time reveal and revokes it', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Consumers & Keys/ }));

    fireEvent.change(screen.getByPlaceholderText(/Key label/), { target: { value: 'ci-runner-key' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create API Key' }));

    expect(screen.getByText(/Copy now — this secret will not be shown again/)).toBeInTheDocument();

    const revokeButtons = screen.getAllByRole('button', { name: 'Revoke' });
    fireEvent.click(revokeButtons[0]);
    expect(screen.getAllByText('REVOKED').length).toBeGreaterThan(0);
  });

  it('toggles between dark and light themes', () => {
    render(<App />);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    fireEvent.click(screen.getByRole('button', { name: 'Switch to light mode' }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });
});
