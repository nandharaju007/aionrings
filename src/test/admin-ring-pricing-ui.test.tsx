import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AdminRingPricing } from '@/components/AdminRingPricing';
const { invoke } = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke } } }));
function show() {
  return render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })}><AdminRingPricing /></QueryClientProvider>);
}
beforeEach(() => {
  invoke.mockReset();
  invoke.mockResolvedValue({ data: { preorder_cents: 19900, msrp_cents: 34900, updated_at: '2026-12-14T12:00:00Z' }, error: null });
});
describe('Admin ring price editing', () => {
  it('saves new prices in cents and displays the returned offer', async () => {
    show();
    const preorder = screen.getByLabelText('Pre-order price ($)');
    await waitFor(() => expect(preorder).toHaveValue(199));
    fireEvent.change(preorder, { target: { value: '249.99' } });
    fireEvent.change(screen.getByLabelText('Planned retail price ($)'), { target: { value: '399' } });
    expect(screen.getByText('$249.99 per ring · 37% OFF · Save $149.01')).toBeInTheDocument();
    invoke.mockImplementation(async (_name, { body }) => ({ data: body.action === 'update' ? { preorder_cents: body.preorder_cents, msrp_cents: body.msrp_cents, updated_at: '2026-12-14T13:00:00Z' } : { preorder_cents: 24999, msrp_cents: 39900, updated_at: '2026-12-14T13:00:00Z' }, error: null }));
    fireEvent.click(screen.getByRole('button', { name: 'Save website prices' }));
    await screen.findByText('Website prices saved.');
    expect(invoke).toHaveBeenCalledWith('ring-pricing', { body: { action: 'update', preorder_cents: 24999, msrp_cents: 39900, expected_updated_at: '2026-12-14T12:00:00Z' } });
  });
  it('does not allow retail below preorder or more than two decimals', async () => {
    show();
    await waitFor(() => expect(screen.getByLabelText('Pre-order price ($)')).toHaveValue(199));
    for (const value of ['400', '199.999', '0']) {
      fireEvent.change(screen.getByLabelText('Pre-order price ($)'), { target: { value } });
      expect(screen.getByRole('button', { name: 'Save website prices' })).toBeDisabled();
    }
  });
  it('does not report success when saving fails', async () => {
    show();
    await waitFor(() => expect(screen.getByLabelText('Pre-order price ($)')).toHaveValue(199));
    invoke.mockResolvedValue({ data: { error: 'Another administrator changed pricing. Reload and try again.' }, error: null });
    fireEvent.click(screen.getByRole('button', { name: 'Save website prices' }));
    await screen.findByText('Another administrator changed pricing. Reload and try again.');
    expect(screen.queryByText('Website prices saved.')).not.toBeInTheDocument();
  });
});
