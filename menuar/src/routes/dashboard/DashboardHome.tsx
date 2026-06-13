import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { UtensilsCrossed, QrCode, ScanLine } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useRestaurant } from "@/lib/RestaurantContext";
import { getTrialInfo } from "@/lib/trial";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { PageHeader } from "./DashboardLayout";

interface Stats {
  menuItems: number;
  tables: number;
  scans: number;
}

export function DashboardHome() {
  const { restaurant } = useRestaurant();
  const [stats, setStats] = useState<Stats | null>(null);
  const trial = getTrialInfo(restaurant);

  useEffect(() => {
    let active = true;
    async function load() {
      const [items, tables, scans] = await Promise.all([
        supabase
          .from("menu_items")
          .select("id", { count: "exact", head: true })
          .eq("restaurant_id", restaurant.id),
        supabase
          .from("tables")
          .select("id", { count: "exact", head: true })
          .eq("restaurant_id", restaurant.id),
        supabase
          .from("scans")
          .select("id", { count: "exact", head: true })
          .eq("restaurant_id", restaurant.id),
      ]);
      if (!active) return;
      setStats({
        menuItems: items.count ?? 0,
        tables: tables.count ?? 0,
        scans: scans.count ?? 0,
      });
    }
    void load();
    return () => {
      active = false;
    };
  }, [restaurant.id]);

  const trialTone =
    trial.status === "active"
      ? "text-success"
      : trial.status === "expired" || trial.status === "cancelled"
        ? "text-error"
        : "text-gold";

  return (
    <div>
      <PageHeader
        title={`Welcome, ${restaurant.business_name}`}
        description="Here's an overview of your AR menu."
      />

      <div className="space-y-6 p-8">
        {/* Trial / subscription status */}
        <Card className="flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-ink-secondary">Subscription status</p>
            <p className={cn("mt-1 text-xl font-semibold", trialTone)}>
              {trial.label}
            </p>
          </div>
          <Link
            to="/dashboard/billing"
            className={buttonVariants({ variant: "secondary", size: "sm" })}
          >
            Manage billing
          </Link>
        </Card>

        {/* Quick stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            icon={<UtensilsCrossed className="h-5 w-5" />}
            label="Menu items"
            value={stats?.menuItems}
          />
          <StatCard
            icon={<QrCode className="h-5 w-5" />}
            label="Tables"
            value={stats?.tables}
          />
          <StatCard
            icon={<ScanLine className="h-5 w-5" />}
            label="Total scans"
            value={stats?.scans}
          />
        </div>

        {/* Public menu link */}
        <Card className="p-6">
          <p className="text-sm text-ink-secondary">Your public menu base URL</p>
          <code className="mt-2 block break-all rounded-lg bg-background px-3 py-2 text-sm text-gold">
            /m/{restaurant.slug}/[table-code]
          </code>
          <p className="mt-2 text-xs text-ink-secondary">
            Create tables to generate scannable QR codes that open this menu.
          </p>
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | undefined;
}) {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <span className="text-sm text-ink-secondary">{label}</span>
        <span className="text-gold">{icon}</span>
      </div>
      <p className="mt-3 text-3xl font-bold">
        {value === undefined ? "—" : value}
      </p>
    </Card>
  );
}
