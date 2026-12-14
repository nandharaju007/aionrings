import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { Check, Copy, Link2, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { stripeEnvironmentOrNull } from "@/lib/stripe";

type Payment = { order_id: string; token: string; status: string };
export type PaymentOrder = {
  orderId: string;
  first_name: string;
  last_name: string;
  email: string;
  items: { ring_size: string; ring_color: string; quantity: number }[];
};

/** Paid / unpaid for the reservations on screen, keyed by reservation id. */
export function useReservationPayments(orderIds: string[]) {
  const environment = stripeEnvironmentOrNull();
  const key = [...orderIds].sort().join(",");
  return useQuery({
    queryKey: ["reservation-payments", environment, key],
    enabled: !!environment && orderIds.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("payment_requests")
        .select("order_id, token, status")
        .eq("environment", environment)
        .in("order_id", orderIds);
      if (error) throw error;
      return Object.fromEntries((data as Payment[]).map((p) => [p.order_id, p])) as Record<string, Payment>;
    },
  });
}

/** One reservation's payment state in Admin, with the action to create or copy its personal payment link. */
export function AdminPaymentCell({ order, payment }: { order: PaymentOrder; payment?: Payment }) {
  const environment = stripeEnvironmentOrNull();
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!environment) return <span className="text-[12px] text-ink-muted">Not set up</span>;
  if (payment?.status === "paid") {
    return <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10px] uppercase tracking-[2px] text-emerald-600">Paid</span>;
  }

  async function copy(token: string) {
    await navigator.clipboard.writeText(`${window.location.origin}/pay/${token}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function create() {
    setBusy(true);
    setError(null);
    const res = await supabase.functions.invoke("create-payment-request", {
      body: {
        environment,
        orderId: order.orderId,
        customerName: `${order.first_name} ${order.last_name}`.trim(),
        customerEmail: order.email,
        items: order.items.map((i) => ({ ring_size: String(i.ring_size), ring_color: i.ring_color, quantity: Number(i.quantity) })),
      },
    });
    setBusy(false);
    if (res.error || !res.data?.token) {
      let message = "Could not create the link";
      if (res.error instanceof FunctionsHttpError) {
        const body = await res.error.context.json().catch(() => null);
        if (body && typeof body.error === "string") message = body.error;
      }
      setError(message);
      return;
    }
    await client.invalidateQueries({ queryKey: ["reservation-payments"] });
    await copy(res.data.token).catch(() => undefined);
  }

  return (
    <div className="inline-flex flex-col items-center gap-1">
      <div className="inline-flex items-center gap-2">
        <span className="text-[12px] text-ink-soft">Unpaid</span>
        {payment ? (
          <button
            onClick={() => copy(payment.token)}
            className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-[11px] text-ink-soft"
            aria-label="Copy payment link"
          >
            {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />} {copied ? "Copied" : "Copy link"}
          </button>
        ) : (
          <button
            onClick={create}
            disabled={busy}
            className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-[11px] text-ink-soft disabled:opacity-50"
            aria-label="Create payment link"
          >
            {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Link2 className="h-3 w-3" />} Create link
          </button>
        )}
      </div>
      {error && <span className="text-[11px] text-red-600">{error}</span>}
    </div>
  );
}
