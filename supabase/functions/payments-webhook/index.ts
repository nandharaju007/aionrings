// Stripe tells us here when a payment link was paid. The sender is proven by its signature.
import { createClient } from "npm:@supabase/supabase-js@2";
import { sendOrderNotice } from "../_shared/order-notice.ts";
import { type StripeEnv, verifyWebhook } from "../_shared/stripe.ts";

let _supabase: ReturnType<typeof createClient> | null = null;
function getSupabase() {
  if (!_supabase) {
    _supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  }
  return _supabase;
}

/** Marks the reservation's payment request paid, once, and tells the orders inbox. */
async function fulfil(session: any, env: StripeEnv) {
  const requestId = session.metadata?.payment_request_id;
  if (!requestId || !/^[0-9a-f-]{36}$/.test(requestId)) {
    console.log("checkout session without a payment request; ignored");
    return;
  }
  const { data, error } = await getSupabase().from("payment_requests")
    .update({
      status: "paid",
      paid_at: new Date().toISOString(),
      stripe_session_id: session.id,
      amount_paid_cents: session.amount_total ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", requestId).eq("environment", env).eq("status", "unpaid")
    .select("id, order_id, customer_name, customer_email, rings, amount_cents")
    .maybeSingle();
  if (error) throw error;
  if (!data) return; // already marked paid by an earlier delivery

  try {
    const row = data as Record<string, any>;
    const paid = ((session.amount_total ?? row.amount_cents) / 100).toFixed(2);
    const lines = [
      env === "sandbox" ? "TEST PAYMENT: no real money moved." : null,
      `Reservation: ${String(row.order_id).slice(-8)}`,
      `Name: ${row.customer_name}`,
      `Email: ${row.customer_email}`,
      `Rings: ${row.rings}`,
      `Paid: $${paid} (tax included, if any)`,
      "",
      "The reservation now shows as Paid in Admin > Reservations and is ready to ship.",
    ].filter((l): l is string => l !== null);
    await sendOrderNotice({
      subject: `${env === "sandbox" ? "[Test] " : ""}aiOn Ring paid: ${row.customer_name}`,
      heading: env === "sandbox" ? "Test payment received" : "Payment received",
      lines,
      replyTo: row.customer_email,
      idempotencyKey: `payment-${row.id}`,
    });
  } catch (e) {
    console.error("owner payment notification failed", e instanceof Error ? e.message : String(e));
  }
}

async function handleWebhook(req: Request, env: StripeEnv) {
  const event = await verifyWebhook(req, env);
  switch (event.type) {
    case "checkout.session.completed": {
      // Delayed methods report "unpaid" here and settle later; wait for the async event for those.
      const session = event.data.object;
      if (session.payment_status !== "unpaid") await fulfil(session, env);
      break;
    }
    case "checkout.session.async_payment_succeeded":
      await fulfil(event.data.object, env);
      break;
    default:
      console.log("Unhandled event:", event.type);
  }
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const rawEnv = new URL(req.url).searchParams.get("env");
  if (rawEnv !== "sandbox" && rawEnv !== "live") {
    console.error("Webhook received with invalid or missing env query parameter:", rawEnv);
    return new Response(JSON.stringify({ received: true, ignored: "invalid env" }), {
      status: 200, headers: { "Content-Type": "application/json" },
    });
  }
  try {
    await handleWebhook(req, rawEnv);
    return new Response(JSON.stringify({ received: true }), { status: 200, headers: { "Content-Type": "application/json" } });
  } catch (e) {
    console.error("Webhook error:", e instanceof Error ? e.message : String(e));
    return new Response("Webhook error", { status: 400 });
  }
});
