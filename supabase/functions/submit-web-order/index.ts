import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.25.76";
import { verifyTurnstile } from "../_shared/turnstile.ts";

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
    return json(data, upstream.status);
  } catch (error) {
    // Log the cause (never the payload) so a slow or unreachable order service is visible.
    console.error("web order forwarding failed", error instanceof Error ? `${error.name}: ${error.message}` : String(error));
    return json({ message: "We could not submit your reservation. Please try again." }, 500);
  }
});
