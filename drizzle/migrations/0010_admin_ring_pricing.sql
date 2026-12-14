CREATE TABLE public.ring_pricing (
 id boolean PRIMARY KEY DEFAULT true CHECK (id = true),
 preorder_cents integer NOT NULL DEFAULT 19900 CHECK (preorder_cents > 0 AND preorder_cents <= 10000000),
 msrp_cents integer NOT NULL DEFAULT 34900 CHECK (msrp_cents >= preorder_cents AND msrp_cents <= 10000000),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.ring_pricing TO anon, authenticated;
GRANT UPDATE ON public.ring_pricing TO authenticated;
GRANT ALL ON public.ring_pricing TO service_role;
ALTER TABLE public.ring_pricing ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public ring prices" ON public.ring_pricing FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins edit ring prices" ON public.ring_pricing FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
INSERT INTO public.ring_pricing (id, preorder_cents, msrp_cents) VALUES (true, 19900, 34900);
CREATE TABLE public.reservation_price_quotes (
 order_id text PRIMARY KEY,
 preorder_cents integer NOT NULL CHECK (preorder_cents > 0),
 msrp_cents integer NOT NULL CHECK (msrp_cents >= preorder_cents),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.reservation_price_quotes TO authenticated;
GRANT ALL ON public.reservation_price_quotes TO service_role;
ALTER TABLE public.reservation_price_quotes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins view reservation quotes" ON public.reservation_price_quotes FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));