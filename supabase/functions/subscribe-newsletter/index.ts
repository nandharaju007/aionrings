import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3.25.76";
import { verifyTurnstile } from "../_shared/turnstile.ts";

const bodySchema = z.object({
  email: z.string().trim().toLowerCase().email().min(6).max(254),
  source: z.string().trim().max(120).optional(),
  "cf-turnstile-response": z.string().min(1).max(2048),
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const raw = await req.json() as Record<string, unknown>;
    const token = z.string().min(1).max(2048).safeParse(raw["cf-turnstile-response"]);
    if (!token.success) return json({ error: "Please complete the security check and try again." }, 403);

    const verification = await verifyTurnstile(req, token.data, "newsletter");
    if (!verification.ok) return json({ error: verification.message }, 403);

    const parsed = bodySchema.safeParse(raw);
    if (!parsed.success) return json({ error: "Please enter a valid email address." }, 400);

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { error } = await supabase.from("newsletter_subscribers").insert({
      email: parsed.data.email,
      source: parsed.data.source || null,
    });
    // Duplicate subscriptions are already in the reader's desired state.
    if (error && error.code !== "23505") throw error;
    return json({ ok: true });
  } catch {
    return json({ error: "We couldn't save that just now. Please try again." }, 500);
  }
});
