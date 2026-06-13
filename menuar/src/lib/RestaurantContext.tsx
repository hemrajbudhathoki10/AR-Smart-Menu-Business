import { createContext, useContext } from "react";
import type { Restaurant } from "./types";

export interface RestaurantContextValue {
  restaurant: Restaurant;
  /** Re-fetch the restaurant row (e.g. after a settings update). */
  refresh: () => Promise<void>;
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
