import { useEffect, useRef, useState } from "react";
import { useParams } from "@tanstack/react-router";
import { Loader2, Utensils } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { loadModelViewer } from "@/lib/ar";
import type { Category, MenuItem, Restaurant, TableRow } from "@/lib/types";
import { MenuItemCard } from "@/components/public/MenuItemCard";

type LoadState =
  | { status: "loading" }
  | { status: "not-found" }
  | { status: "error"; message: string }
  | {
      status: "ready";
      restaurant: Restaurant;
      table: TableRow;
      categories: Category[];
      items: MenuItem[];
    };

export function PublicMenuPage() {
  const { slug, tableCode } = useParams({ from: "/m/$slug/$tableCode" });
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const scanLogged = useRef(false);

  useEffect(() => {
    let active = true;

    async function load() {
      // 1. Resolve the restaurant by slug (public read).
      const { data: restaurant, error: rErr } = await supabase
        .from("restaurants")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();

      if (rErr) {
        if (active) setState({ status: "error", message: rErr.message });
        return;
      }
      if (!restaurant) {
        if (active) setState({ status: "not-found" });
        return;
      }

      // 2. Resolve the table by code, scoped to this restaurant.
      const { data: table } = await supabase
        .from("tables")
        .select("*")
        .eq("code", tableCode)
        .eq("restaurant_id", restaurant.id)
        .maybeSingle();

      if (!table) {
        if (active) setState({ status: "not-found" });
        return;
      }

      // 3. Fetch categories + available items (RLS returns only available).
      const [cats, items] = await Promise.all([
        supabase
          .from("categories")
          .select("*")
          .eq("restaurant_id", restaurant.id)
          .order("sort_order", { ascending: true }),
        supabase
          .from("menu_items")
          .select("*")
          .eq("restaurant_id", restaurant.id)
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: true }),
      ]);

      if (!active) return;
      setState({
        status: "ready",
        restaurant: restaurant as Restaurant,
        table: table as TableRow,
        categories: (cats.data as Category[]) ?? [],
        items: (items.data as MenuItem[]) ?? [],
      });

      // 4. Log the scan exactly once per page load (guarded against
      //    React StrictMode's double-invoke in dev).
      if (!scanLogged.current) {
        scanLogged.current = true;
        void supabase.from("scans").insert({
          table_id: table.id,
          restaurant_id: restaurant.id,
          user_agent:
            typeof navigator !== "undefined" ? navigator.userAgent : null,
        });
      }

      // Warm up the AR viewer script (only ever loaded on this /m/ route).
      void loadModelViewer().catch(() => {});
    }

    void load();
    return () => {
      active = false;
    };
  }, [slug, tableCode]);

  if (state.status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center text-ink-secondary">
        <Loader2 className="h-6 w-6 animate-spin text-gold" />
      </div>
    );
  }

  if (state.status === "not-found") {
    return <NotFoundState />;
  }

  if (state.status === "error") {
    return (
      <div className="flex min-h-screen items-center justify-center px-6 text-center">
        <p className="text-sm text-error">
          Something went wrong loading this menu. Please try again.
        </p>
      </div>
    );
  }

  const { restaurant, table, categories, items } = state;

  // Group items by category, preserving category sort order; uncategorised last.
  const grouped = categories
    .map((cat) => ({
      category: cat,
      items: items.filter((i) => i.category_id === cat.id),
    }))
    .filter((g) => g.items.length > 0);

  const uncategorised = items.filter(
    (i) => !i.category_id || !categories.some((c) => c.id === i.category_id),
  );

  return (
    <div className="min-h-screen pb-16">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-5">
          {restaurant.logo_url ? (
            <img
              src={restaurant.logo_url}
              alt=""
              className="h-10 w-10 rounded-lg object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gold/10 text-gold">
              <Utensils className="h-5 w-5" />
            </div>
          )}
          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold">
              {restaurant.business_name}
            </h1>
            <p className="text-xs text-ink-secondary">{table.label}</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4">
        {items.length === 0 && (
          <p className="py-16 text-center text-ink-secondary">
            This menu has no items yet.
          </p>
        )}

        {grouped.map(({ category, items: catItems }) => (
          <Section key={category.id} title={category.name} items={catItems} />
        ))}

        {uncategorised.length > 0 && (
          <Section
            title={grouped.length > 0 ? "More" : "Menu"}
            items={uncategorised}
          />
        )}
      </main>

      <footer className="mx-auto max-w-2xl px-4 pt-8 text-center text-xs text-ink-secondary">
        Powered by Menu<span className="text-gold">AR</span>
      </footer>
    </div>
  );
}

function Section({ title, items }: { title: string; items: MenuItem[] }) {
  return (
    <section className="pt-6">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-secondary">
        {title}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((item) => (
          <MenuItemCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}

function NotFoundState() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center">
      <Utensils className="h-10 w-10 text-ink-secondary" />
      <h1 className="text-xl font-semibold">Menu not found</h1>
      <p className="max-w-sm text-sm text-ink-secondary">
        We couldn't find this menu. Please double-check the QR code on your table
        or ask a staff member for help.
      </p>
    </div>
  );
}
