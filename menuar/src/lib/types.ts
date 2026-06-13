/** Row shapes mirroring supabase/001_initial_schema.sql. */

export type SubscriptionStatus = "trial" | "active" | "cancelled" | string;

export interface Restaurant {
  id: string;
  owner_id: string;
  business_name: string;
  slug: string;
  suburb: string | null;
  phone: string | null;
  logo_url: string | null;
  trial_ends_at: string | null;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  subscription_status: SubscriptionStatus;
  created_at: string;
}

export interface Category {
  id: string;
  restaurant_id: string;
  name: string;
  sort_order: number;
  created_at: string;
}

export interface MenuItem {
  id: string;
  restaurant_id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  price_aud: number | null;
  photo_url: string | null;
  glb_model_url: string | null;
  usdz_model_url: string | null;
  ar_enabled: boolean;
  dietary_tags: string[];
  is_available: boolean;
  sort_order: number;
  created_at: string;
}

export interface TableRow {
  id: string;
  restaurant_id: string;
  label: string;
  code: string;
  created_at: string;
}

export interface Scan {
  id: string;
  table_id: string | null;
  restaurant_id: string;
  scanned_at: string;
  user_agent: string | null;
  created_at: string;
}

/** Dietary tag options used by the menu item form (PRD §3.4). */
export const DIETARY_TAGS = [
  "GF",
  "Vegan",
  "Vegetarian",
  "Dairy Free",
  "Nut Free",
  "Halal",
  "Spicy",
] as const;

export type DietaryTag = (typeof DIETARY_TAGS)[number];
