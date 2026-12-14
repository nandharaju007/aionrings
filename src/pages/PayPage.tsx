import { useCallback, useMemo } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";
import { supabase } from "@/integrations/supabase/client";
import { getStripe, stripeEnvironmentOrNull } from "@/lib/stripe";
import { usd } from "@/lib/pricing";

type Item = { ring_size: string; ring_color: string; quantity: number };
type PaymentRequest = { firstName: string; items: Item[]; rings: number; amountCents: number; status: "unpaid" | "paid" };

const FINISH: Record<string, string> = { midnight: "Midnight Black", silver: "Titanium Silver", rose: "Rose Gold" };
const TOKEN = /^[a-f0-9]{48}$/;

async function readError(error: unknown, fallback: string) {
  if (error instanceof FunctionsHttpError) {
    const body = await error.context.json().catch(() => null);
    if (body && typeof body.error === "string") return body.error;
  }
  return fallback;
}

/** The page a reservation holder opens from their personal payment link. */
export default function PayPage() {
  const { token = "" } = useParams();
  const [params] = useSearchParams();
  const returned = params.has("session_id");
  const environment = stripeEnvironmentOrNull();
  const valid = TOKEN.test(token);

  const { data, error, isLoading } = useQuery<PaymentRequest, Error>({
    queryKey: ["payment-request", token, environment],
    enabled: valid && !!environment,
    retry: false,
    // After paying, Stripe's confirmation reaches us a moment later; keep checking until it shows.
    refetchInterval: (q) => (returned && q.state.data?.status !== "paid" ? 2000 : false),
    queryFn: async () => {
      const res = await supabase.functions.invoke("payment-request", { body: { token, environment } });
      if (res.error) throw new Error(await readError(res.error, "We could not load this payment link. Please try again."));
      return res.data as PaymentRequest;
    },
  });

  const fetchClientSecret = useCallback(async () => {
    const returnUrl = `${window.location.origin}/pay/${token}?session_id={CHECKOUT_SESSION_ID}`;
    const res = await supabase.functions.invoke("create-checkout", { body: { token, environment, returnUrl } });
    if (res.error || !res.data?.clientSecret) {
      throw new Error(await readError(res.error, "We could not open the payment form. Please try again."));
    }
    return res.data.clientSecret as string;
  }, [token, environment]);
  const options = useMemo(() => ({ fetchClientSecret }), [fetchClientSecret]);

  let body: React.ReactNode;
  if (!environment) {
    body = <Notice title="Payments are not open yet" text="Card payment is not switched on for this site yet. Please contact us and we will help." />;
  } else if (!valid || error) {
    body = <Notice title="This payment link is not valid" text={error?.message ?? "Please use the link from our message, or contact us for a new one."} />;
  } else if (isLoading || !data) {
    body = (
      <div className="py-24 text-center text-ink-muted" role="status">
        <Loader2 className="mr-2 inline-block h-4 w-4 animate-spin" /> Loading your reservation…
      </div>
    );
  } else if (data.status === "paid") {
    body = (
      <div className="mx-auto max-w-lg py-16 text-center" data-testid="pay-thanks">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" aria-hidden />
        <h1 className="mt-6 text-4xl font-light text-ink">Thank you{data.firstName ? `, ${data.firstName}` : ""}.</h1>
        <p className="mt-4 leading-relaxed text-ink-soft">
          Your payment is confirmed. We will ship your aiOn Ring to the address on your reservation and email you the
          tracking details once it is on its way. A receipt has been sent to your email.
        </p>
        <Summary data={data} />
        <Link to="/" className="btn-brand mt-8 inline-flex">Back to aiOn</Link>
      </div>
    );
  } else if (returned) {
    body = (
      <div className="py-24 text-center text-ink-muted" role="status">
        <Loader2 className="mr-2 inline-block h-4 w-4 animate-spin" /> Confirming your payment…
      </div>
    );
  } else {
    body = (
      <div className="mx-auto max-w-2xl py-12">
        <p className="text-[11px] font-medium uppercase tracking-[0.32em] text-primary">Your aiOn Ring is ready</p>
        <h1 className="mt-3 text-4xl font-light text-ink">
          {data.firstName ? `${data.firstName}, complete` : "Complete"} your reservation
        </h1>
        <p className="mt-3 text-ink-soft">Pay securely by card to confirm your ring. Shipping is free.</p>
        <Summary data={data} />
        <div id="checkout" className="mt-8 overflow-hidden rounded-2xl border border-border bg-white">
          <EmbeddedCheckoutProvider stripe={getStripe()} options={options}>
            <EmbeddedCheckout />
          </EmbeddedCheckoutProvider>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SEO title="Complete your reservation - aiOn" description="Pay for your reserved aiOn Ring." path="/pay" image="/og-image.jpg" noindex />
      <Header />
      {/* Below the fixed header, so the notice never sits under the menu. */}
      <div className="pt-20"><PaymentTestModeBanner /></div>
      <main className="flex-1 px-6 pt-4">{body}</main>
      <Footer />
    </div>
  );
}

function Summary({ data }: { data: PaymentRequest }) {
  return (
    <div className="mt-8 rounded-2xl border border-border bg-white p-5 text-left" data-testid="pay-summary">
      <ul className="space-y-2 text-[14px] text-ink">
        {data.items.map((i, n) => (
          <li key={n} className="flex justify-between gap-4">
            <span>aiOn Ring · {FINISH[i.ring_color] ?? i.ring_color} · Size {i.ring_size}</span>
            <span className="text-ink-soft">× {i.quantity}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex justify-between border-t border-border pt-4 text-[15px] font-medium text-ink">
        <span>{data.status === "paid" ? "Reservation total" : "Total before tax"}</span>
        <span>{usd(data.amountCents / 100)}</span>
      </div>
      {data.status !== "paid" && (
        <p className="mt-2 text-xs text-ink-soft">Free shipping. Any sales tax is added in the payment form below.</p>
      )}
    </div>
  );
}

function Notice({ title, text }: { title: string; text: string }) {
  return (
    <div className="mx-auto max-w-md py-24 text-center">
      <h1 className="text-3xl font-light text-ink">{title}</h1>
      <p className="mt-4 text-ink-soft">{text}</p>
      <Link to="/contact" className="btn-brand mt-8 inline-flex">Contact us</Link>
    </div>
  );
}
