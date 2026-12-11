import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.25.76";
import { verifyTurnstile } from "../_shared/turnstile.ts";

const KIT_URL = "https://aionringcloudservice-csbbbub5bxc0c9cw.canadacentral-01.azurewebsites.net/api/sizing-kits";
const kitSchema = z.object({
  name: z.string().trim().min(2).max(100),
  address: z.string().trim().min(5).max(200),
  city: z.string().trim().min(2).max(100),
  region: z.string().trim().min(1).max(100),
  postcode: z.string().trim().min(3).max(12).regex(/^[A-Za-z0-9][A-Za-z0-9 -]*$/),
  country: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(7).max(20).regex(/^\+?[0-9][0-9 ()-]*$/),
}).strict();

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
    const token = z.string().min(1).max(2048).safeParse(body["cf-turnstile-response"]);
    if (!token.success) return json({ message: "Please complete the security check and try again." }, 403);

    const verification = await verifyTurnstile(req, token.data, "sizing_kit");
    if (!verification.ok) return json({ message: verification.message }, 403);

    const { ["cf-turnstile-response"]: _token, ...kitBody } = body;
    const parsed = kitSchema.safeParse(kitBody);
    if (!parsed.success) return json({ message: "Please check your sizing-kit details and try again." }, 400);

    const upstream = await fetch(KIT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
      signal: AbortSignal.timeout(60_000),
    });
    const data = await upstream.json().catch(() => null);
    if (!data) return json({ message: "The sizing-kit service returned an invalid response. Please try again." }, 502);
    return json(data, upstream.status);
  } catch (error) {
    // Log the cause (never the payload) so a slow or unreachable order service is visible.
    console.error("sizing kit forwarding failed", error instanceof Error ? `${error.name}: ${error.message}` : String(error));
    return json({ message: "Your request could not be saved. Please try again." }, 500);
  }
});
