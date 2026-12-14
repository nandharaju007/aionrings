// Public: opens the Stripe payment form for one payment link. The amount comes from the saved request, never the browser.
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3.25.76";
import { createStripeClient } from "../_shared/stripe.ts";
import { isAllowedReturnUrl } from "../_shared/payment-amount.ts";

const PRICE_ID = "aion_ring_preorder";
const schema = z.object({
  token: z.string().regex(/^[a-f0-9]{48}$/),
  environment: z.enum(["sandbox", "live"]),
  returnUrl: z.string().max(500).refine(isAllowedReturnUrl),
});
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: "This payment link is not valid." }, 400);
    const { token, environment, returnUrl } = parsed.data;

    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: request, error } = await db.from("payment_requests")
      .select("id, order_id, customer_email, rings, amount_cents, currency, status")
      .eq("token", token).eq("environment", environment).maybeSingle();
    if (error) throw error;
    if (!request) return json({ error: "This payment link is not valid." }, 404);
    if (request.status === "paid") return json({ error: "This reservation is already paid." }, 409);

    const stripe = createStripeClient(environment);
    const prices = await stripe.prices.list({ lookup_keys: [PRICE_ID] });
    if (!prices.data.length) throw new Error("Price not found");
    const price = prices.data[0];
    const productId = typeof price.product === "string" ? price.product : price.product.id;
    const product = await stripe.products.retrieve(productId);

    const base = {
      line_items: [{
        price_data: {
          currency: request.currency,
          product: productId,
          unit_amount: Math.round(request.amount_cents / request.rings),
        },
        quantity: request.rings,
      }],
      mode: "payment" as const,
      ui_mode: "embedded_page" as const,
      return_url: returnUrl,
      customer_email: request.customer_email,
      payment_intent_data: {
        description: product.name,
        metadata: { payment_request_id: request.id, order_id: request.order_id },
      },
      metadata: { payment_request_id: request.id, order_id: request.order_id, managed_payments: "false" },
    };
    // Stripe works out and collects any sales tax; filing it stays with the business.
    // Until the business address is saved in Stripe it refuses to calculate tax, so the
    // payment form opens without tax rather than not at all.
    let session;
    try {
      session = await stripe.checkout.sessions.create({ ...base, automatic_tax: { enabled: true } });
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      if (!/head office address|origin address/i.test(message)) throw e;
      console.warn("automatic tax unavailable (no business address in Stripe); opening checkout without tax");
      session = await stripe.checkout.sessions.create(base);
    }
    return json({ clientSecret: session.client_secret });
  } catch (error) {
    console.error("create-checkout failed", error instanceof Error ? error.message : String(error));
    return json({ error: "We could not open the payment form. Please try again." }, 500);
  }
});
