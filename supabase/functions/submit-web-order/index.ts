import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.25.76";
import { notifyOwner } from "npm:@lovable.dev/email-js@0.20.0";
import { verifyTurnstile } from "../_shared/turnstile.ts";
import { RING_PREORDER_PRICE } from "../_shared/pricing.ts";

const FINISH: Record<string, string> = { midnight: "Midnight Black", silver: "Titanium Silver", rose: "Rose Gold" };

const ORDER_URL = "https://aionringcloudservice-csbbbub5bxc0c9cw.canadacentral-01.azurewebsites.net/api/web-orders";
const tokenSchema = z.string().min(1).max(2048);
const orderSchema = z.object({
  first_name: z.string().trim().min(1).max(100),
  last_name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(7).max(40).regex(/^\+?[0-9][0-9 ().-]*$/),
  phone_code: z.string().trim().max(10).optional(),
  phone_iso: z.string().trim().max(2).optional(),
  address: z.string().trim().min(5).max(200),
  city: z.string().trim().max(100),
  state: z.string().trim().max(100),
  zip_code: z.string().trim().max(20),
  country: z.string().trim().min(2).max(100),
  referral_source: z.string().trim().min(1).max(100),
  partner_code: z.string().trim().max(100).optional(),
  items: z.array(z.object({
    ring_size: z.enum(["6", "7", "8", "9", "10", "11", "12", "13"]),
    ring_color: z.enum(["midnight", "silver", "rose"]),
    quantity: z.number().int().min(1).max(100),
  })).min(1).max(10),
});

/** Tells the project's owner about a recorded reservation. Never throws: the shopper's answer does not depend on it. */
async function emailOwner(order: z.infer<typeof orderSchema>, saved: unknown) {
  try {
    const rec = (saved && typeof saved === "object" ? saved : {}) as Record<string, unknown>;
    const inner = (rec.order && typeof rec.order === "object" ? rec.order : rec) as Record<string, unknown>;
    const ref = [inner.orderNumber, inner.order_number, inner.reservation_number, inner.id, inner._id]
      .find((v) => typeof v === "string" || typeof v === "number");
    const rings = order.items.reduce((n, i) => n + i.quantity, 0);
    const lines = order.items.map((i) => `- ${i.quantity} x size ${i.ring_size}, ${FINISH[i.ring_color] ?? i.ring_color}`);
    const place = [order.address, order.city, order.state, order.zip_code, order.country].filter(Boolean).join(", ");
    const text = [
      ref ? `Reservation: ${ref}` : null,
      `Name: ${order.first_name} ${order.last_name}`,
      `Email: ${order.email}`,
      `Phone: ${order.phone_code ? `+${order.phone_code.replace(/^\+/, "")} ` : ""}${order.phone}`,
      `Ship to: ${place}`,
      "",
      `Rings (${rings}):`,
      ...lines,
      "",
      `Pre-order total: $${rings * RING_PREORDER_PRICE} ($${RING_PREORDER_PRICE} per ring, before taxes and shipping). No payment taken.`,
      `How they heard about aiOn: ${order.referral_source}`,
      order.partner_code ? `Partner code: ${order.partner_code}` : null,
      "",
      "Reply to this email to answer the customer. The full record is in Admin > Reservations.",
    ].filter((l) => l !== null).join("\n");
    const result = await notifyOwner(
      { subject: `New aiOn Ring reservation: ${rings} ring${rings === 1 ? "" : "s"}`, text, replyTo: order.email },
      { apiKey: Deno.env.get("LOVABLE_API_KEY"), idempotencyKey: `web-order-${ref ?? crypto.randomUUID()}` },
    );
    console.log("owner notification", JSON.stringify(result));
  } catch (error) {
    console.error("owner notification failed", error instanceof Error ? error.message : String(error));
  }
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ message: "Method not allowed" }, 405);

  try {
    const body = await req.json() as Record<string, unknown>;
    const token = tokenSchema.safeParse(body["cf-turnstile-response"]);
    if (!token.success) return json({ message: "Please complete the security check and try again." }, 403);

    const verification = await verifyTurnstile(req, token.data, "preorder");
    if (!verification.ok) return json({ message: verification.message }, 403);

    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) return json({ message: "Please check your reservation details and try again." }, 400);

    const upstream = await fetch(ORDER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
      signal: AbortSignal.timeout(60_000),
    });
    const data = await upstream.json().catch(() => null);
    if (!data) return json({ message: "The reservation service returned an invalid response. Please try again." }, 502);
    if (upstream.ok) await emailOwner(parsed.data, data);
    return json(data, upstream.status);
  } catch (error) {
    // Log the cause (never the payload) so a slow or unreachable order service is visible.
    console.error("web order forwarding failed", error instanceof Error ? `${error.name}: ${error.message}` : String(error));
    return json({ message: "We could not submit your reservation. Please try again." }, 500);
  }
});
