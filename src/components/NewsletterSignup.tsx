import { useRef, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { validateEmail } from "@/lib/email";
import { TurnstileField, type TurnstileFieldHandle } from "@/components/TurnstileField";
import { TURNSTILE_FIELD, TURNSTILE_SITE_KEY } from "@/lib/turnstile";
import { publicFunctionError } from "@/lib/function-errors";

type State = "idle" | "sending" | "done";

export function NewsletterSignup({ source }: { source: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaError, setCaptchaError] = useState<string | null>(null);
  const captchaRef = useRef<TurnstileFieldHandle>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const value = email.trim().toLowerCase();
    const check = validateEmail(value);
    if (!check.ok) {
      setError(check.message ?? "Please enter a valid email address.");
      return;
    }
    if (!captchaToken) {
      setCaptchaError("Please complete the security check before subscribing.");
      return;
    }
    setError(null);
    setCaptchaError(null);
    setState("sending");
    try {
      const { error: submitError } = await supabase.functions.invoke("subscribe-newsletter", {
        body: { email: value, source: source.slice(0, 120), [TURNSTILE_FIELD]: captchaToken },
      });
      if (submitError) throw submitError;
      setState("done");
    } catch (submitError) {
      setState("idle");
      setError(await publicFunctionError(submitError, "We couldn't save that just now. Please try again."));
    } finally {
      captchaRef.current?.reset();
    }
  }

  return (
    <section aria-labelledby="newsletter-heading" className="rounded-3xl border border-border bg-white px-6 py-10 text-center md:px-12 md:py-14">
      <p className="text-[11px] font-medium uppercase tracking-[0.32em] text-primary">The aiOn letter</p>
      <h2 id="newsletter-heading" className="mx-auto mt-4 max-w-xl font-editorial text-3xl font-light leading-tight text-ink md:text-4xl">
        Thoughtful reading on sleep, recovery and everyday wellness.
      </h2>
      <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-ink-soft">
        New articles and launch news, sent occasionally. No noise, and you can leave whenever you like.
      </p>
      {state === "done" ? (
        <p role="status" className="mx-auto mt-8 max-w-md text-[15px] font-medium text-ink">
          You're on the list. Thank you for reading.
        </p>
      ) : (
        <form onSubmit={onSubmit} noValidate className="mx-auto mt-8 max-w-md">
          <div className="flex flex-col gap-3 sm:flex-row">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              aria-invalid={!!error}
              aria-describedby={error ? "newsletter-error" : undefined}
              className={`h-12 flex-1 rounded-full border bg-canvas px-5 text-[15px] text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-primary/40 ${error ? "border-destructive" : "border-border"}`}
            />
            <button
              type="submit"
              disabled={state === "sending"}
              className="h-12 rounded-full bg-ink px-7 text-[14px] font-medium text-canvas transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {state === "sending" ? "Joining…" : "Subscribe"}
            </button>
          </div>
          <TurnstileField
            ref={captchaRef}
            siteKey={TURNSTILE_SITE_KEY}
            action="newsletter"
            onTokenChange={setCaptchaToken}
            onError={setCaptchaError}
            className="mt-4 text-left"
          />
          {captchaError && <p role="alert" className="mt-2 text-left text-[13px] text-destructive">{captchaError}</p>}
        </form>
      )}
      {error && (
        <p id="newsletter-error" role="alert" className="mt-3 text-[13px] text-destructive">
          {error}
        </p>
      )}
    </section>
  );
}
