import { assert, assertEquals } from "jsr:@std/assert";
import { verifyTurnstile } from "../_shared/turnstile.ts";

const originalFetch = globalThis.fetch;

function prepare() {
  Deno.env.set("TURNSTILE_SECRET_KEY", "unit-test-secret");
  Deno.env.set("TURNSTILE_HOSTNAMES", "aionrings.com,www.aionrings.com");
}

async function restore() {
  globalThis.fetch = originalFetch;
  Deno.env.delete("TURNSTILE_SECRET_KEY");
  Deno.env.delete("TURNSTILE_HOSTNAMES");
}

Deno.test("Turnstile rejects a missing token without calling Siteverify", async () => {
  prepare();
  let called = false;
  globalThis.fetch = () => { called = true; throw new Error("unexpected"); };
  try {
    const result = await verifyTurnstile(new Request("https://aionrings.com"), undefined, "contact");
    assertEquals(result.ok, false);
    assertEquals(called, false);
  } finally {
    await restore();
  }
});

Deno.test("Turnstile accepts a fresh token with the expected action and hostname", async () => {
  prepare();
  let submitted: URLSearchParams | undefined;
  globalThis.fetch = (_input, init) => {
    submitted = init?.body as URLSearchParams;
    return Promise.resolve(Response.json({ success: true, action: "contact", hostname: "aionrings.com" }));
  };
  try {
    const request = new Request("https://aionrings.com", { headers: { "cf-connecting-ip": "192.0.2.10" } });
    const result = await verifyTurnstile(request, "fresh-token", "contact");
    assertEquals(result.ok, true);
    assertEquals(submitted?.get("response"), "fresh-token");
    assertEquals(submitted?.get("remoteip"), "192.0.2.10");
  } finally {
    await restore();
  }
});

Deno.test("Turnstile rejects the wrong action", async () => {
  prepare();
  globalThis.fetch = () => Promise.resolve(Response.json({ success: true, action: "newsletter", hostname: "aionrings.com" }));
  try {
    const result = await verifyTurnstile(new Request("https://aionrings.com"), "wrong-action", "contact");
    assertEquals(result.ok, false);
  } finally {
    await restore();
  }
});

Deno.test("Turnstile rejects an unapproved hostname", async () => {
  prepare();
  globalThis.fetch = () => Promise.resolve(Response.json({ success: true, action: "contact", hostname: "attacker.example" }));
  try {
    const result = await verifyTurnstile(new Request("https://aionrings.com"), "wrong-host", "contact");
    assertEquals(result.ok, false);
  } finally {
    await restore();
  }
});

Deno.test("Turnstile rejects expired and duplicate tokens reported by Cloudflare", async () => {
  prepare();
  globalThis.fetch = () => Promise.resolve(Response.json({ success: false, "error-codes": ["timeout-or-duplicate"] }));
  try {
    const result = await verifyTurnstile(new Request("https://aionrings.com"), "replayed-token", "contact");
    assertEquals(result.ok, false);
  } finally {
    await restore();
  }
});

Deno.test("Turnstile fails closed on a Siteverify network error", async () => {
  prepare();
  globalThis.fetch = () => Promise.reject(new Error("network unavailable"));
  try {
    const result = await verifyTurnstile(new Request("https://aionrings.com"), "token", "contact");
    assert(!result.ok);
    assert(result.message.includes("could not verify"));
  } finally {
    await restore();
  }
});

Deno.test("Turnstile accepts this project's own preview address", async () => {
  prepare();
  globalThis.fetch = () => Promise.resolve(Response.json({
    success: true, action: "preorder", hostname: "6364f665-74ae-471d-8587-02f7c43239af.lovableproject.com",
  }));
  try {
    const result = await verifyTurnstile(new Request("https://aionrings.com"), "preview-token", "preorder");
    assertEquals(result.ok, true);
  } finally {
    await restore();
  }
});
