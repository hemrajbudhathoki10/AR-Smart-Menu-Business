import { getTrialInfo } from "@/lib/trial";
import { useRestaurant } from "@/lib/RestaurantContext";
import { Card } from "@/components/ui/card";
import { PageHeader } from "./DashboardLayout";

/** Chunk 4 builds Stripe Checkout + Customer Portal here. */
export function BillingPage() {
  const { restaurant } = useRestaurant();
  const trial = getTrialInfo(restaurant);

  return (
    <div>
      <PageHeader
        title="Billing"
        description="Manage your MenuAR subscription."
      />
      <div className="p-8">
        <Card className="p-6">
          <p className="text-sm text-ink-secondary">Current status</p>
          <p className="mt-1 text-xl font-semibold text-gold">{trial.label}</p>
          <p className="mt-4 text-sm text-ink-secondary">
            Stripe Checkout ($149 AUD/month) and the Customer Portal are wired up
            in Chunk 4.
          </p>
        </Card>
      </div>
    </div>
  );
}
