import { useCallback, useEffect, useState } from "react";
import { Link, Outlet, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/lib/supabase";
import { useSession } from "@/lib/useSession";
import { RestaurantProvider } from "@/lib/RestaurantContext";
import { getTrialInfo } from "@/lib/trial";
import type { Restaurant } from "@/lib/types";
import { SidebarNav } from "@/components/dashboard/SidebarNav";

/**
 * Protected dashboard shell. Guards the route (redirects to /auth when logged
 * out), loads the owner's restaurant row, and provides it to all child routes.
 */
export function DashboardLayout() {
  const navigate = useNavigate();
  const { session, loading: sessionLoading } = useSession();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loadingRestaurant, setLoadingRestaurant] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const userId = session?.user.id;

  const loadRestaurant = useCallback(async () => {
    if (!userId) return;
    const { data, error } = await supabase
      .from("restaurants")
      .select("*")
      .eq("owner_id", userId)
      .maybeSingle();

    if (error) {
      setError(error.message);
    } else {
      setRestaurant(data as Restaurant | null);
    }
    setLoadingRestaurant(false);
  }, [userId]);

  // Redirect out when definitively logged out.
  useEffect(() => {
    if (!sessionLoading && !session) {
      navigate({ to: "/auth", search: { mode: "login" }, replace: true });
    }
  }, [sessionLoading, session, navigate]);

  useEffect(() => {
    if (userId) void loadRestaurant();
  }, [userId, loadRestaurant]);

  if (sessionLoading || (session && loadingRestaurant)) {
    return (
      <div className="flex min-h-screen items-center justify-center text-ink-secondary">
        Loading…
      </div>
    );
  }

  if (!session) return null; // redirect in flight

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6 text-center">
        <p className="text-error">Could not load your restaurant: {error}</p>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-ink-secondary">
          No restaurant is linked to this account. This usually means signup did
          not finish creating it.
        </p>
        <button
          type="button"
          onClick={() => supabase.auth.signOut()}
          className="text-sm font-medium text-gold hover:text-gold-hover"
        >
          Sign out
        </button>
      </div>
    );
  }

  // Writes are locked once the trial has expired with no active subscription.
  const trial = getTrialInfo(restaurant);
  const canWrite = trial.status === "trial" || trial.status === "active";

  return (
    <RestaurantProvider
      value={{ restaurant, refresh: loadRestaurant, canWrite }}
    >
      <div className="flex min-h-screen">
        <SidebarNav />
        <div className="flex-1 overflow-x-hidden">
          {!canWrite && <WriteLockBanner />}
          <Outlet />
        </div>
      </div>
    </RestaurantProvider>
  );
}

/** Shown across the dashboard once the trial has expired. */
function WriteLockBanner() {
  return (
    <div className="flex flex-col gap-2 border-b border-error/40 bg-error/10 px-8 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
      <span className="text-error">
        Your free trial has ended. Editing is locked until you subscribe — your
        public menu pages stay live.
      </span>
      <Link
        to="/dashboard/billing"
        className="font-semibold text-gold hover:text-gold-hover"
      >
        Subscribe →
      </Link>
    </div>
  );
}

/** Shared page header used by dashboard pages. */
export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-border px-8 py-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold">{title}</h1>
        {description && (
          <p className="mt-1 text-sm text-ink-secondary">{description}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
