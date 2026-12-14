import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { z } from 'npm:zod@3.25.76';
import { readRingPrices } from '../_shared/ring-pricing.ts';
import { validRingPrices } from '../_shared/ring-price-rules.ts';
const schema = z.object({
  action: z.enum(['read', 'update']),
  preorder_cents: z.number().int().optional(),
  msrp_cents: z.number().int().optional(),
  expected_updated_at: z.string().optional(),
});
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  try {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: 'Invalid pricing request' }, 400);
    const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    if (parsed.data.action === 'read') return json(await readRingPrices(db));
    const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
    const caller = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: `Bearer ${jwt}` } } });
    const { data: user } = await caller.auth.getUser(jwt);
    if (!user?.user) return json({ error: 'Please sign in as an administrator.' }, 401);
    const { data: allowed } = await caller.rpc('has_role', { _user_id: user.user.id, _role: 'admin' });
    if (!allowed) return json({ error: 'Only administrators can change ring prices.' }, 403);
    const { preorder_cents, msrp_cents, expected_updated_at } = parsed.data;
    if (!validRingPrices({ preorder_cents: preorder_cents!, msrp_cents: msrp_cents! }) || !expected_updated_at) return json({ error: 'Enter positive prices with no more than two decimal places; planned retail must be at least the pre-order price.' }, 400);
    const { data, error } = await db.from('ring_pricing').update({ preorder_cents, msrp_cents, updated_at: new Date().toISOString() }).eq('id', true).eq('updated_at', expected_updated_at).select('preorder_cents, msrp_cents, updated_at').maybeSingle();
    if (error) throw error;
    if (!data) return json({ error: 'Another administrator changed pricing. Reload and try again.' }, 409);
    return json(data);
  } catch (e) {
    console.error('ring-pricing failed', e instanceof Error ? e.message : String(e));
    return json({ error: 'Could not load or save ring pricing. Please try again.' }, 500);
  }
});
