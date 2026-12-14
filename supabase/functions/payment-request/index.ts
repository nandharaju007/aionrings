// Public: what the holder of a payment link may see about it. The link's token is the key.
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3.25.76";

const schema = z.object({
  token: z.string().regex(/^[a-f0-9]{48}$/),
  environment: z.enum(["sandbox", "live"]),
});
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: "This payment link is not valid." }, 404);
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data, error } = await db.from("payment_requests")
      .select("customer_name, items, rings, amount_cents, status")
      .eq("token", parsed.data.token).eq("environment", parsed.data.environment).maybeSingle();
    if (error) throw error;
    if (!data) return json({ error: "This payment link is not valid." }, 404);
    return json({
      firstName: String(data.customer_name).trim().split(/\s+/)[0] ?? "",
      items: data.items,
      rings: data.rings,
      amountCents: data.amount_cents,
      status: data.status,
    });
  } catch (error) {
    console.error("payment-request failed", error instanceof Error ? error.message : String(error));
    return json({ error: "We could not load this payment link. Please try again." }, 500);
  }
});
