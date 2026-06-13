import { useRestaurant } from "@/lib/RestaurantContext";
import { Card } from "@/components/ui/card";
import { PageHeader } from "./DashboardLayout";

/** Chunk 4 builds profile edit + password change here. */
export function SettingsPage() {
  const { restaurant } = useRestaurant();

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Update your restaurant profile and password."
      />
      <div className="p-8">
        <Card className="space-y-2 p-6 text-sm">
          <Row label="Business name" value={restaurant.business_name} />
          <Row label="Slug" value={restaurant.slug} />
          <Row label="Suburb" value={restaurant.suburb ?? "—"} />
          <Row label="Phone" value={restaurant.phone ?? "—"} />
          <p className="pt-3 text-ink-secondary">
            Editable profile fields and password change arrive in Chunk 4.
          </p>
        </Card>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-ink-secondary">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
