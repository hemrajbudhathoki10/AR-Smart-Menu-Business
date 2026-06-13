// POST /functions/v1/stripe-webhook
// Syncs Stripe subscription state back into restaurants.subscription_status.
// Configure this function with verify_jwt = false (Stripe calls it directly)
// and add the endpoint's signing secret as STRIPE_WEBHOOK_SECRET.
import Stripe from "npm:stripe@16";
import { stripe, adminClient } from "../_shared/stripe.ts";

/** Map a Stripe subscription status to our restaurants.subscription_status. */
function mapStatus(s: Stripe.Subscription.Status): string {
  switch (s) {
    case "active":
    case "trialing":
      return "active";
    case "canceled":
    case "unpaid":
    case "incomplete_expired":
      return "cancelled";
    default:
      return s; // past_due, incomplete, paused — surface as-is
  }
}

async function syncByCustomer(
  customerId: string,
  patch: Record<string, unknown>,
) {
  const supabase = adminClient();
  await supabase
    .from("restaurants")
    .update(patch)
    .eq("stripe_customer_id", customerId);
}

Deno.serve(async (req) => {
  const signature = req.headers.get("stripe-signature");
  const body = await req.text();

  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(
      body,
      signature ?? "",
      Deno.env.get("STRIPE_WEBHOOK_SECRET") ?? "",
    );
  } catch (err) {
    console.error("Webhook signature verification failed", err);
    return new Response("Invalid signature", { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.customer) {
          await syncByCustomer(String(session.customer), {
            subscription_status: "active",
            stripe_subscription_id: session.subscription
              ? String(session.subscription)
              : null,
          });
        }
        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;
        await syncByCustomer(String(sub.customer), {
          subscription_status: mapStatus(sub.status),
          stripe_subscription_id: sub.id,
        });
        break;
      }
      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        await syncByCustomer(String(sub.customer), {
          subscription_status: "cancelled",
        });
        break;
      }
      default:
        // Unhandled event types are acknowledged so Stripe stops retrying.
        break;
    }
  } catch (err) {
    console.error("Webhook handler error", err);
    return new Response("Handler error", { status: 500 });
  }

  return new Response(JSON.stringify({ received: true }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
});
