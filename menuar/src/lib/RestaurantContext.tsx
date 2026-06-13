import { createContext, useContext } from "react";
import type { Restaurant } from "./types";

export interface RestaurantContextValue {
  restaurant: Restaurant;
  /** Re-fetch the restaurant row (e.g. after a settings update). */
  refresh: () => Promise<void>;
  /**
   * Whether dashboard write actions are allowed. False once the trial has
   * expired with no active subscription. The public /m/ pages are NEVER gated
   * by this — they stay live regardless of billing state.
   */
  canWrite: boolean;
}

const RestaurantContext = createContext<RestaurantContextValue | null>(null);

export const RestaurantProvider = RestaurantContext.Provider;

/** Access the current owner's restaurant. Only valid inside the dashboard. */
export function useRestaurant(): RestaurantContextValue {
  const ctx = useContext(RestaurantContext);
  if (!ctx) {
    throw new Error("useRestaurant must be used within the dashboard layout");
  }
  return ctx;
}
