import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { ringPricingKey, useRingPricing } from '@/hooks/use-ring-pricing';
import { priceOffer, validRingPrices } from '../../supabase/functions/_shared/ring-price-rules';
import { usd } from '@/lib/pricing';
import { Button } from '@/components/ui/button';
export function AdminRingPricing() {
  const query = useRingPricing();
  const client = useQueryClient();
  const [preorder, setPreorder] = useState('');
  const [msrp, setMsrp] = useState('');
  const [saved, setSaved] = useState(false);
  const [version, setVersion] = useState('');
  useEffect(() => {
    if (!version && query.data) {
      setPreorder((query.data.preorder_cents / 100).toFixed(2));
      setMsrp((query.data.msrp_cents / 100).toFixed(2));
      setVersion(query.data.updated_at!);
    }
  }, [query.data, version]);
  const candidate = { preorder_cents: Math.round(Number(preorder) * 100), msrp_cents: Math.round(Number(msrp) * 100) };
  const valid = /^\d+(\.\d{1,2})?$/.test(preorder) && /^\d+(\.\d{1,2})?$/.test(msrp) && validRingPrices(candidate);
  const offer = valid ? priceOffer(candidate) : null;
  const save = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke('ring-pricing', { body: { action: 'update', ...candidate, expected_updated_at: version } });
      if (error instanceof FunctionsHttpError) {
        const body = await error.context.json().catch(() => null);
        throw new Error(body?.error ?? 'Could not save pricing');
      }
      if (error || data?.error) throw error ?? new Error(data.error);
      return data;
    },
    onSuccess: async (data) => {
      client.setQueryData(ringPricingKey, data);
      setVersion(data.updated_at);
      await client.invalidateQueries({ queryKey: ringPricingKey });
      setSaved(true);
    },
  });
  return <section aria-labelledby="website-ring-pricing-heading" className="max-w-2xl mb-10 rounded-2xl border border-border bg-white p-6">
    <h2 id="website-ring-pricing-heading" className="text-lg font-medium text-ink">Website ring pricing</h2>
    <p className="mt-2 text-[13px] text-ink-soft">Updates website offers, new reservation summaries, order notices and personal payment requests. All prices are USD per ring, before tax. Shipping stays free; reservations take no payment.</p>
    {query.isError && <p role="alert" className="mt-4 text-sm text-red-600">Could not load current website prices. Please reload before editing.</p>}
    <div className="my-5 grid gap-4 sm:grid-cols-2">
      <label className="text-[13px] text-ink-soft">Pre-order price ($)<input type="number" min="0.01" step="0.01" value={preorder} onChange={e => { setPreorder(e.target.value); setSaved(false); }} className="mt-1 h-11 w-full rounded-lg border border-border px-3 text-ink" /></label>
      <label className="text-[13px] text-ink-soft">Planned retail price ($)<input type="number" min="0.01" step="0.01" value={msrp} onChange={e => { setMsrp(e.target.value); setSaved(false); }} className="mt-1 h-11 w-full rounded-lg border border-border px-3 text-ink" /></label>
    </div>
    {offer && <p className="mb-4 text-sm text-primary">{usd(candidate.preorder_cents / 100)} per ring · {offer.percent_off}% OFF · Save {usd(offer.saving_cents / 100)}</p>}
    {!valid && version && <p role="alert" className="mb-4 text-sm text-red-600">Enter positive prices with up to two decimals. Planned retail must be at least the pre-order price.</p>}
    <p className="mb-5 text-xs text-ink-muted">Existing quoted reservations and issued payment links keep their price. Paid orders never change. Other open pages refresh within 30 seconds or when reopened. The separate mobile-app pricing below is unchanged.</p>
    <Button onClick={() => save.mutate()} disabled={!valid || !version || query.isError || save.isPending}>{save.isPending ? 'Saving website prices…' : 'Save website prices'}</Button>
    {save.error && <p role="alert" className="mt-3 text-sm text-red-600">{save.error.message}</p>}
    {saved && <p role="status" className="mt-3 text-sm text-emerald-600">Website prices saved.</p>}
  </section>;
}
