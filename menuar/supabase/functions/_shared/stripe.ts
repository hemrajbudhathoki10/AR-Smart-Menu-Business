import Stripe from "npm:stripe@16";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

/** Stripe client configured for the Deno (fetch-based) Edge runtime. */
export const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") ?? "", {
  apiVersion: "2024-06-20",
  httpClient: Stripe.createFetchHttpClient(),
});

/**
 * A Supabase client scoped to the calling user's JWT, so Row Level Security
 * applies (the user can only read/update their own restaurant).
 */
export function userClient(req: Request) {
  return createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? "",
    {
      global: {
        headers: { Authorization: req.headers.get("Authorization") ?? "" },
      },
    },
  );
}

/** A service-role client for the webhook (no user context). */
export function adminClient() {
  return createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } },
  );
}
