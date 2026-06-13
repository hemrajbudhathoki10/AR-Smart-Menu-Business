// POST /functions/v1/create-portal-session
// Returns a Stripe Customer Portal URL so the owner can manage/cancel their
// subscription. Requires an existing Stripe customer (i.e. they subscribed).
import { corsHeaders, jsonResponse } from "../_shared/cors.ts";
import { stripe, userClient } from "../_shared/stripe.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const supabase = userClient(req);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return jsonResponse({ error: "Not authenticated" }, 401);

    const { data: restaurant } = await supabase
      .from("restaurants")
      .select("stripe_customer_id")
      .eq("owner_id", user.id)
      .maybeSingle();

    const customerId = restaurant?.stripe_customer_id as string | null;
    if (!customerId) {
      return jsonResponse({ error: "No subscription to manage yet" }, 400);
    }

    const appUrl = Deno.env.get("APP_URL") ?? "http://localhost:5173";
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${appUrl}/dashboard/billing`,
    });

    return jsonResponse({ url: session.url });
  } catch (err) {
    console.error("create-portal-session error", err);
    return jsonResponse({ error: "Could not open billing portal" }, 500);
  }
});
