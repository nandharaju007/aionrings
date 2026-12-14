import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { DEFAULT_RING_PRICES, type RingPrices } from '../../supabase/functions/_shared/ring-price-rules';
export const ringPricingKey = ['website-ring-pricing'];
export function useRingPricing() {
  const query = useQuery({
    queryKey: ringPricingKey,
    queryFn: async (): Promise<RingPrices> => {
      const { data, error } = await supabase.functions.invoke('ring-pricing', { body: { action: 'read' } });
      if (error || data?.error) throw error ?? new Error(data.error);
      return data;
    },
    staleTime: 0,
    refetchInterval: 30000,
    refetchOnWindowFocus: 'always',
  });
  const prices = query.data ?? DEFAULT_RING_PRICES;
  return { ...query, prices, preorder: prices.preorder_cents / 100, msrp: prices.msrp_cents / 100 };
}
