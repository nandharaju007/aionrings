const SITE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

type SiteVerifyResult = {
  success?: boolean;
  action?: string;
  hostname?: string;
  "error-codes"?: string[];
};

export type TurnstileVerification =
  | { ok: true }
  | { ok: false; message: string };

// This project's own preview addresses. Cloudflare reports the hostname the check ran on, so these cannot be spoofed.
const PROJECT_PREVIEW_HOSTNAMES = [
  "6364f665-74ae-471d-8587-02f7c43239af.lovableproject.com",
  "id-preview--6364f665-74ae-471d-8587-02f7c43239af.lovable.app",
];

function hostnames() {
  const configured = (Deno.env.get("TURNSTILE_HOSTNAMES") ?? "")
    .split(",")
    .map((hostname) => hostname.trim().toLowerCase())
    .filter(Boolean);
  // The preview addresses count only once the live hostnames are configured.
  return new Set(configured.length ? [...configured, ...PROJECT_PREVIEW_HOSTNAMES] : []);
}

export async function verifyTurnstile(
  req: Request,
  token: unknown,
  expectedAction: string,
): Promise<TurnstileVerification> {
  const secret = Deno.env.get("TURNSTILE_SECRET_KEY");
  const expectedHostnames = hostnames();
  if (
    !secret ||
    expectedHostnames.size === 0 ||
    typeof token !== "string" ||
    token.length === 0 ||
    token.length > 2048
  ) {
    return { ok: false, message: "Please complete the security check and try again." };
  }

  let result: SiteVerifyResult;
  try {
    const remoteip = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    const response = await fetch(SITE_VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      signal: AbortSignal.timeout(10_000),
      body: new URLSearchParams({
        secret,
        response: token,
        ...(remoteip ? { remoteip } : {}),
      }),
    });
    if (!response.ok) throw new Error(`Siteverify returned ${response.status}`);
    result = await response.json() as SiteVerifyResult;
  } catch {
    return { ok: false, message: "We could not verify the security check. Please try again." };
  }

  if (
    result.success !== true ||
    result.action !== expectedAction ||
    !result.hostname ||
    !expectedHostnames.has(result.hostname.toLowerCase())
  ) {
    console.warn("Turnstile verification rejected", {
      expectedAction,
      hostname: result.hostname ?? null,
      errorCodes: result["error-codes"] ?? [],
    });
    return { ok: false, message: "Security verification failed. Please refresh the check and try again." };
  }

  return { ok: true };
}
