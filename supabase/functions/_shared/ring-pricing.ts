import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';
import type { RingPrices } from './ring-price-rules.ts';
export async function readRingPrices(db: SupabaseClient): Promise<RingPrices> {
  const { data, error } = await db.from('ring_pricing').select('preorder_cents, msrp_cents, updated_at').eq('id', true).single();
  if (error || !data) throw new Error('Ring prices are temporarily unavailable');
  return data;
}
