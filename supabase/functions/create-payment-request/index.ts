// Admin only: creates (or returns) the one payment link for a reservation.
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3.25.76";
import { quotedUnitCents } from "../_shared/ring-price-rules.ts";
import { ringsInOrder } from "../_shared/payment-amount.ts";

const schema = z.object({
  environment: z.enum(["sandbox", "live"]),
  orderId: z.string().trim().regex(/^[a-zA-Z0-9_-]{1,64}$/),
  customerName: z.string().trim().min(1).max(201),
  customerEmail: z.string().trim().email().max(254),
  items: z.array(z.object({
    ring_size: z.string().trim().min(1).max(4),
    ring_color: z.string().trim().min(1).max(20),
    quantity: z.number().int().min(1).max(100),
  })).min(1).max(10),
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    const { data: u } = token ? await admin.auth.getUser(token) : { data: null };
    if (!u?.user) return json({ error: "Sign in as an admin to create payment links." }, 401);
    const { data: isAdmin } = await admin.rpc("has_role", { _user_id: u.user.id, _role: "admin" });
    if (isAdmin !== true) return json({ error: "Only admins can create payment links." }, 403);

    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
    const { environment, orderId, customerName, customerEmail, items } = parsed.data;

    const existing = await admin.from("payment_requests").select("token, status, amount_cents")
      .eq("order_id", orderId).eq("environment", environment).maybeSingle();
    if (existing.data) return json(existing.data);

    const { data: quote, error: quoteError } = await admin.from("reservation_price_quotes").select("preorder_cents, msrp_cents").eq("order_id", orderId).maybeSingle();
    if (quoteError) throw quoteError;
    const rings = ringsInOrder(items);
    const linkToken = Array.from(crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(16).padStart(2, "0")).join("");
    const { data, error } = await admin.from("payment_requests").insert({
      token: linkToken,
      order_id: orderId,
      customer_name: customerName,
      customer_email: customerEmail.toLowerCase(),
      items,
      rings,
      amount_cents: rings * quotedUnitCents(quote),
      environment,
      created_by: u.user.id,
    }).select("token, status, amount_cents").single();
    if (error) {
      // Two clicks at once: the other one won, so hand back its link.
      const again = await admin.from("payment_requests").select("token, status, amount_cents")
        .eq("order_id", orderId).eq("environment", environment).maybeSingle();
      if (again.data) return json(again.data);
      throw error;
    }
    return json(data);
  } catch (error) {
    console.error("create-payment-request failed", error instanceof Error ? error.message : String(error));
    return json({ error: "The payment link could not be created. Please try again." }, 500);
  }
});
