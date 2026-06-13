import type { Restaurant } from "./types";

export interface TrialInfo {
  status: "trial" | "active" | "cancelled" | "expired";
  /** Whole days remaining in the trial (>= 0); null when not on trial. */
  daysRemaining: number | null;
  label: string;
}

/**
 * Derive a human-friendly subscription/trial state from a restaurant row.
 * An "active" subscription is always active. A trial whose trial_ends_at has
 * passed is reported as "expired" (Chunk 4 uses this to lock dashboard writes).
 */
export function getTrialInfo(restaurant: Restaurant): TrialInfo {
  const status = restaurant.subscription_status;

  if (status === "active") {
    return { status: "active", daysRemaining: null, label: "Active" };
  }
  if (status === "cancelled") {
    return { status: "cancelled", daysRemaining: null, label: "Cancelled" };
  }

  // Treat anything else as a trial.
  if (!restaurant.trial_ends_at) {
    return { status: "trial", daysRemaining: null, label: "Trial" };
  }

  const endsAt = new Date(restaurant.trial_ends_at).getTime();
  const msLeft = endsAt - Date.now();
  const daysRemaining = Math.max(0, Math.ceil(msLeft / (1000 * 60 * 60 * 24)));

  if (msLeft <= 0) {
    return { status: "expired", daysRemaining: 0, label: "Trial expired" };
  }
  return {
    status: "trial",
    daysRemaining,
    label: `Trial — ${daysRemaining} day${daysRemaining === 1 ? "" : "s"} left`,
  };
}
