// POST /functions/v1/create-checkout-session
// Creates (or reuses) a Stripe customer for the caller's restaurant and returns
// a Checkout Session URL for the $149 AUD/month subscription.
//
// The Stripe SECRET key lives only here (server-side) — never in the frontend.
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

    const { data: restaurant, error } = await supabase
      .from("restaurants")
      .select("id, business_name, stripe_customer_id")
      .eq("owner_id", user.id)
      .maybeSingle();
    if (error || !restaurant) {
      return jsonResponse({ error: "Restaurant not found" }, 404);
    }

    // Ensure a Stripe customer exists for this restaurant.
    let customerId = restaurant.stripe_customer_id as string | null;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email ?? undefined,
        name: restaurant.business_name,
        metadata: { restaurant_id: restaurant.id, supabase_user_id: user.id },
      });
      customerId = customer.id;
      await supabase
        .from("restaurants")
        .update({ stripe_customer_id: customerId })
        .eq("id", restaurant.id);
    }

    const appUrl = Deno.env.get("APP_URL") ?? "http://localhost:5173";
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      line_items: [{ price: Deno.env.get("STRIPE_PRICE_ID") ?? "", quantity: 1 }],
      allow_promotion_codes: true,
      success_url: `${appUrl}/dashboard/billing?checkout=success`,
      cancel_url: `${appUrl}/dashboard/billing?checkout=cancelled`,
      subscription_data: { metadata: { restaurant_id: restaurant.id } },
    });

    return jsonResponse({ url: session.url });
  } catch (err) {
    console.error("create-checkout-session error", err);
    return jsonResponse({ error: "Could not start checkout" }, 500);
  }
});
