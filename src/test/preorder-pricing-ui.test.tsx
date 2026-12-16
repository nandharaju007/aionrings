import { fireEvent, render, screen, waitFor, cleanup } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import PreOrderPage from '@/pages/PreOrderPage';

const { invoke } = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke } } }));
vi.mock('@/components/Header', () => ({ Header: () => null }));
vi.mock('@/components/Footer', () => ({ Footer: () => null }));
vi.mock('@/components/SEO', () => ({ SEO: () => null }));
vi.mock('@/components/PhysicalRingSizer', () => ({ PhysicalRingSizer: () => null }));
vi.mock('@/components/TurnstileField', async () => {
  const { forwardRef } = await import('react');
  return { TurnstileField: forwardRef(() => null) };
});

afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe('Pre-order Admin-priced totals', () => {
  it('keeps preview, summary and Reserve totals consistent with fetched prices and quantity', async () => {
    invoke.mockResolvedValue({ data: { preorder_cents: 24999, msrp_cents: 39900, updated_at: '2026-12-16T21:00:00Z' }, error: null });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={client}><MemoryRouter><PreOrderPage /></MemoryRouter></QueryClientProvider>);
    const line = screen.getByTestId('preorder-total-line');
    await waitFor(() => expect(line).toHaveTextContent('Pre-order total $249.99'));
    expect(line).toHaveTextContent('Planned retail price $399');
    expect(line).toHaveTextContent('You save $149.01');
    expect(screen.getByText('1 ring · $249.99')).toBeInTheDocument();
    expect(screen.getByTestId('order-summary')).toHaveTextContent('Pre-order total$249.99');

    fireEvent.click(screen.getByRole('button', { name: /^Increase$/ }));
    expect(line).toHaveTextContent('Pre-order total $499.98');
    expect(line).toHaveTextContent('Planned retail price $798');
    expect(line).toHaveTextContent('You save $298.02');
    expect(screen.getByText('2 rings · $499.98')).toBeInTheDocument();
    expect(screen.getByTestId('order-summary')).toHaveTextContent('Pre-order total$499.98');
    expect(invoke).toHaveBeenCalledWith('ring-pricing', { body: { action: 'read' } });
    expect(invoke.mock.calls.every(([name]) => name === 'ring-pricing')).toBe(true);
    client.clear();
  });
});