// Sends a reservation or payment notice to the orders inbox. Never throws: the caller's own work does not depend on it.
import { notifyOwner } from "npm:@lovable.dev/email-js@0.20.0";
import { sendTemplateEmail } from "./transactional-email-templates/send-email.ts";
import { ORDERS_EMAIL } from "./transactional-email-templates/order-notice.tsx";

export interface OrderNotice {
  subject: string;
  heading: string;
  lines: string[];
  replyTo?: string;
  /** Names one occurrence of the event, so a retry sends one email. */
  idempotencyKey: string;
}

export async function sendOrderNotice(notice: OrderNotice): Promise<{ sent: boolean; via: "orders" | "owner" | "none" }> {
  let problem = "";
  try {
    const result = await sendTemplateEmail("order-notice", ORDERS_EMAIL, {
      templateData: { subject: notice.subject, heading: notice.heading, lines: notice.lines },
      idempotencyKey: `order-notice-${notice.idempotencyKey}`,
      replyTo: notice.replyTo,
    });
    if (result.sent) {
      console.log("order notice sent to the orders inbox");
      return { sent: true, via: "orders" };
    }
    problem = result.reason;
  } catch (error) {
    problem = error instanceof Error ? error.message : String(error);
  }
  console.error("order notice to the orders inbox failed:", problem);

  // The orders inbox could not be reached: tell the project's owner instead, so no order goes unannounced.
  try {
    const fallback = await notifyOwner(
      {
        subject: notice.subject,
        text: [`(Could not be delivered to ${ORDERS_EMAIL}: ${problem})`, "", ...notice.lines].join("\n"),
        replyTo: notice.replyTo,
      },
      { apiKey: Deno.env.get("LOVABLE_API_KEY"), idempotencyKey: notice.idempotencyKey },
    );
    console.log("owner notification", JSON.stringify(fallback));
    return { sent: fallback.sent, via: fallback.sent ? "owner" : "none" };
  } catch (error) {
    console.error("owner notification failed", error instanceof Error ? error.message : String(error));
    return { sent: false, via: "none" };
  }
}
