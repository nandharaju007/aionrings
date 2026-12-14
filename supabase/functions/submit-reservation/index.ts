import { createClient } from "npm:@supabase/supabase-js@2";
import { readRingPrices } from "../_shared/ring-pricing.ts";
import { priceOffer } from "../_shared/ring-price-rules.ts";
import { escapeHtml } from "../_shared/escape-html.ts";
import { verifyTurnstile } from "../_shared/turnstile.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface Payload {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  country: string;
  items: Array<{ ring_size: string; ring_color?: string; quantity: number }>;
  referral_source?: string;
  partner_code?: string;
  "cf-turnstile-response"?: string;
}

function isValid(p: Partial<Payload>): p is Payload {
  const required: (keyof Payload)[] = [
    "first_name","last_name","email","phone","address","city","state","zip_code","country"
  ];
  for (const k of required) {
    const v = p[k];
    if (v === undefined || v === null || (typeof v === "string" && !v.trim())) return false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email!)) return false;
  if (!Array.isArray(p.items) || p.items.length < 1 || p.items.length > 10) return false;
  let total = 0;
  for (const it of p.items) {
    if (!it || typeof it.ring_size !== "string" || !it.ring_size.trim()) return false;
    if (typeof it.quantity !== "number" || it.quantity < 1 || it.quantity > 10) return false;
    total += it.quantity;
  }
  if (total > 20) return false;
  return true;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = (await req.json()) as Partial<Payload>;
    const verification = await verifyTurnstile(req, body["cf-turnstile-response"], "preorder");
    if (!verification.ok) {
      return new Response(JSON.stringify({ error: verification.message }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!isValid(body)) {
      return new Response(JSON.stringify({ error: "Invalid input" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const prices = await readRingPrices(supabase);
    const RING_PREORDER_PRICE = prices.preorder_cents / 100;
    const RING_MSRP = prices.msrp_cents / 100;
    const { saving_cents, percent_off: RING_PERCENT_OFF } = priceOffer(prices);
    const RING_SAVING = saving_cents / 100;

    // Look up partner if provided
    let partner_code: string | null = null;
    let partner_name: string | null = null;
    if (body.partner_code?.trim()) {
      const code = body.partner_code.trim().toLowerCase();
      const { data: partner } = await supabase
        .from("partners")
        .select("code, name, status")
        .eq("code", code)
        .maybeSingle();
      if (partner && partner.status === "active") {
        partner_code = partner.code;
        partner_name = partner.name;
      }
    }

    const rows = body.items.map((it) => ({
      first_name: body.first_name.trim(),
      last_name: body.last_name.trim(),
      email: body.email.trim().toLowerCase(),
      phone: body.phone.trim(),
      address: body.address.trim(),
      city: body.city.trim(),
      state: body.state.trim(),
      zip_code: body.zip_code.trim(),
      country: body.country.trim(),
      ring_size: it.ring_size.trim(),
      ring_color: it.ring_color?.trim() || null,
      quantity: it.quantity,
      referral_source: body.referral_source?.trim() || null,
      partner_code,
      partner_name,
    }));

    const { data: inserted, error } = await supabase
      .from("reservations")
      .insert(rows)
      .select("reservation_number, ring_size, ring_color, quantity");

    if (error) throw error;

    const { error: quoteError } = await supabase.from("reservation_price_quotes").insert(inserted.map(r => ({ order_id: r.id, preorder_cents: prices.preorder_cents, msrp_cents: prices.msrp_cents })));
    if (quoteError) console.error("reservation price quote failed", quoteError.message);
    const primary = inserted[0];
    const totalRings = inserted.reduce((s, r) => s + (r.quantity ?? 0), 0);
    const itemsHtml = inserted
      .map((r) => `<li style="margin:4px 0;">${escapeHtml(r.quantity)} × Size ${escapeHtml(r.ring_size)}${r.ring_color ? ` · ${escapeHtml(r.ring_color)}` : ""}, <span style="color:#4FB3FF;font-family:monospace;">${escapeHtml(r.reservation_number)}</span></li>`)
      .join("");
    const itemsPlain = inserted
      .map((r) => `${escapeHtml(r.quantity)} × Size ${escapeHtml(r.ring_size)}${r.ring_color ? ` (${escapeHtml(r.ring_color)})` : ""}, ${escapeHtml(r.reservation_number)}`)
      .join("<br>");

    const resendKey = Deno.env.get("RESEND_API_KEY");
    if (resendKey) {
      const html = `
        <div style="font-family:Inter,-apple-system,sans-serif;background:#0A1628;color:#E8F0F9;padding:40px 24px;">
          <div style="max-width:560px;margin:0 auto;background:linear-gradient(180deg,#0F1E33,#0A1628);border:1px solid rgba(79,179,255,0.15);border-radius:20px;padding:40px;">
            <h1 style="font-size:28px;font-weight:300;letter-spacing:-0.5px;margin:0 0 8px;">Your aiOn Ring is reserved.</h1>
            <p style="color:#8B9DAF;font-size:15px;margin:0 0 32px;">The Full Circle of Health, reserved in your name.</p>
            <div style="background:rgba(79,179,255,0.06);border:1px solid rgba(79,179,255,0.2);border-radius:14px;padding:24px;margin-bottom:24px;">
              <div style="font-size:11px;letter-spacing:3px;color:#4FB3FF;text-transform:uppercase;margin-bottom:12px;">Your Rings</div>
              <ul style="list-style:none;padding:0;margin:0;color:#E8F0F9;font-size:14px;">${itemsHtml}</ul>
              <p style="margin:16px 0 0;padding-top:14px;border-top:1px solid rgba(79,179,255,0.2);color:#E8F0F9;font-size:14px;">Pre-order total: <strong style="color:#fff;font-size:18px;">$${(totalRings * prices.preorder_cents / 100).toFixed(2)}</strong> <span style="color:#8B9DAF;text-decoration:line-through;">$${(totalRings * prices.msrp_cents / 100).toFixed(2)}</span></p>
              <p style="margin:6px 0 0;color:#8B9DAF;font-size:12px;">$${RING_PREORDER_PRICE} per ring on pre-order (planned retail price $${RING_MSRP}, ${RING_PERCENT_OFF}% off, you save $${(totalRings * saving_cents / 100).toFixed(2)}). Before taxes and shipping. No payment has been taken.</p>
            </div>
            <p style="color:#B8C5D3;line-height:1.7;font-size:14px;">Hi ${escapeHtml(body.first_name)}, we've secured <strong style="color:#fff;">${totalRings} × aiOn Ring${totalRings>1?"s":""}</strong>. You'll be among the first to receive shipping details as we approach launch.</p>
            ${partner_name ? `<p style="color:#B8C5D3;line-height:1.7;font-size:14px;margin-top:16px;">Referred by <strong style="color:#fff;">${escapeHtml(partner_name)}</strong>, an official aiOn Partner.</p>` : ""}
            <p style="color:#5A6B7E;font-size:12px;margin-top:32px;">aiOn Health Science LLC · A Mazo Solutions Inc company</p>
          </div>
        </div>`;

      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "aiOn Rings <orders@aionrings.com>",
          to: [body.email],
          subject: `Your aiOn Ring reservation ${primary.reservation_number}`,
          html,
        }),
      }).catch((e) => console.error("Resend send failed:", e));

      // Internal notification
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Authorization": `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: "aiOn Rings <orders@aionrings.com>",
          to: ["orders@aionrings.com"],
          subject: `New reservation ${primary.reservation_number}${partner_name ? ` · ${partner_name}` : ""}`,
          html: `<div style="font-family:Inter,sans-serif;padding:20px;">
            <h2>New aiOn reservation</h2>
            <p>${escapeHtml(body.first_name)} ${escapeHtml(body.last_name)} · ${escapeHtml(body.email)} · ${escapeHtml(body.phone)}</p>
            <p>${itemsPlain}</p>
            <p>${escapeHtml(body.address)}, ${escapeHtml(body.city)}, ${escapeHtml(body.state)} ${escapeHtml(body.zip_code)}, ${escapeHtml(body.country)}</p>
            ${partner_name ? `<p><strong>Partner:</strong> ${escapeHtml(partner_name)} (${escapeHtml(partner_code)})</p>` : ""}
          </div>`,
        }),
      }).catch((e) => console.error("Resend internal send failed:", e));
    }

    return new Response(JSON.stringify({
      ok: true,
      reservation_number: primary.reservation_number,
      reservation_numbers: inserted.map((r) => r.reservation_number),
      partner_name,
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("submit-reservation error:", e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});