import { useEffect, useState } from "react";
import { useSearch } from "@tanstack/react-router";
import { Check, ExternalLink } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useRestaurant } from "@/lib/RestaurantContext";
import { getTrialInfo } from "@/lib/trial";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "./DashboardLayout";

const PLAN_FEATURES = [
  "Unlimited menu items & categories",
  "Per-table QR codes",
  "AR on iPhone & Android",
  "Public, login-free diner pages",
  "Basic scan analytics",
];

export function BillingPage() {
  const { restaurant, refresh } = useRestaurant();
  const search = useSearch({ from: "/dashboard/billing" });
  const trial = getTrialInfo(restaurant);
  const [busy, setBusy] = useState<"checkout" | "portal" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isActive = trial.status === "active";

  // Returning from Stripe Checkout — re-fetch so the new status shows once the
  // webhook has landed.
  useEffect(() => {
    if (search.checkout === "success") void refresh();
  }, [search.checkout, refresh]);

  async function startCheckout() {
    setError(null);
    setBusy("checkout");
    const { data, error } = await supabase.functions.invoke(
      "create-checkout-session",
      { body: {} },
    );
    setBusy(null);
    if (error || !data?.url) {
      setError(error?.message ?? "Could not start checkout. Try again.");
      return;
    }
    window.location.href = data.url as string;
  }

  async function openPortal() {
    setError(null);
    setBusy("portal");
    const { data, error } = await supabase.functions.invoke(
      "create-portal-session",
      { body: {} },
    );
    setBusy(null);
    if (error || !data?.url) {
      setError(error?.message ?? "Could not open the billing portal.");
      return;
    }
    window.location.href = data.url as string;
  }

  const statusTone =
    trial.status === "active"
      ? "text-success"
      : trial.status === "expired" || trial.status === "cancelled"
        ? "text-error"
        : "text-gold";

  return (
    <div>
      <PageHeader
        title="Billing"
        description="Manage your MenuAR subscription."
      />

      <div className="grid gap-6 p-8 lg:grid-cols-2">
        <Card className="p-6">
          <p className="text-sm text-ink-secondary">Current status</p>
          <p className={cn("mt-1 text-2xl font-semibold", statusTone)}>
            {trial.label}
          </p>

          {search.checkout === "success" && (
            <p className="mt-3 text-sm text-success">
              Thanks for subscribing! Your status updates within a moment.
            </p>
          )}
          {search.checkout === "cancelled" && (
            <p className="mt-3 text-sm text-ink-secondary">
              Checkout cancelled — no charge was made.
            </p>
          )}
          {error && <p className="mt-3 text-sm text-error">{error}</p>}

          <div className="mt-6 flex flex-wrap gap-3">
            {!isActive && (
              <Button onClick={startCheckout} disabled={busy !== null}>
                {busy === "checkout" ? "Redirecting…" : "Subscribe — $149/mo"}
              </Button>
            )}
            {restaurant.stripe_customer_id && (
              <Button
                variant="secondary"
                onClick={openPortal}
                disabled={busy !== null}
              >
                <ExternalLink className="h-4 w-4" />
                {busy === "portal" ? "Opening…" : "Manage billing"}
              </Button>
            )}
          </div>

          <p className="mt-4 text-xs text-ink-secondary">
            Your public menu pages stay live regardless of subscription status.
          </p>
        </Card>

        <Card className="p-6">
          <p className="text-sm text-ink-secondary">MenuAR plan</p>
          <p className="mt-1 text-2xl font-semibold">
            $149 <span className="text-base text-ink-secondary">AUD / month</span>
          </p>
          <ul className="mt-5 space-y-2.5">
            {PLAN_FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-2.5 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                <span className="text-ink-secondary">{f}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
