import { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Box, ImageOff } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useRestaurant } from "@/lib/RestaurantContext";
import { formatAud } from "@/lib/utils";
import type { Category, MenuItem } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CategoryManager } from "@/components/dashboard/CategoryManager";
import { MenuItemModal } from "@/components/dashboard/MenuItemModal";
import { PageHeader } from "./DashboardLayout";

export function MenuPage() {
  const { restaurant, canWrite } = useRestaurant();
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  const load = useCallback(async () => {
    const [cats, menuItems] = await Promise.all([
      supabase
        .from("categories")
        .select("*")
        .eq("restaurant_id", restaurant.id)
        .order("sort_order", { ascending: true }),
      supabase
        .from("menu_items")
        .select("*")
        .eq("restaurant_id", restaurant.id)
        .order("created_at", { ascending: true }),
    ]);
    setCategories((cats.data as Category[]) ?? []);
    setItems((menuItems.data as MenuItem[]) ?? []);
    setLoading(false);
  }, [restaurant.id]);

  useEffect(() => {
    void load();
  }, [load]);

  function openCreate() {
    setEditingItem(null);
    setModalOpen(true);
  }

  function openEdit(item: MenuItem) {
    setEditingItem(item);
    setModalOpen(true);
  }

  async function deleteItem(item: MenuItem) {
    if (!window.confirm(`Delete “${item.name}”? This cannot be undone.`)) return;
    await supabase.from("menu_items").delete().eq("id", item.id);
    void load();
  }

  const categoryName = (id: string | null) =>
    id ? (categories.find((c) => c.id === id)?.name ?? "Uncategorised") : "Uncategorised";

  return (
    <div>
      <PageHeader
        title="Menu Items"
        description="Manage your categories, dishes, and their AR models."
        actions={
          <Button onClick={openCreate} disabled={!canWrite}>
            <Plus className="h-4 w-4" />
            Add item
          </Button>
        }
      />

      <div className="grid gap-6 p-8 lg:grid-cols-[1fr_2fr]">
        <CategoryManager
          categories={categories}
          onChanged={load}
          canWrite={canWrite}
        />

        <Card className="overflow-hidden">
          <div className="border-b border-border px-6 py-4">
            <h2 className="text-lg font-semibold">Dishes</h2>
          </div>

          {loading ? (
            <p className="p-6 text-sm text-ink-secondary">Loading…</p>
          ) : items.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-ink-secondary">No menu items yet.</p>
              <Button onClick={openCreate} className="mt-4" disabled={!canWrite}>
                <Plus className="h-4 w-4" />
                Add your first dish
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-4 p-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-background">
                    {item.photo_url ? (
                      <img
                        src={item.photo_url}
                        alt=""
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.visibility =
                            "hidden";
                        }}
                      />
                    ) : (
                      <ImageOff className="h-5 w-5 text-ink-secondary" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-medium">{item.name}</p>
                      {item.ar_enabled && (
                        <Badge className="border-gold/40 text-gold">
                          <Box className="mr-1 h-3 w-3" /> AR
                        </Badge>
                      )}
                      {!item.is_available && (
                        <Badge className="border-error/40 text-error">
                          Hidden
                        </Badge>
                      )}
                    </div>
                    <p className="truncate text-sm text-ink-secondary">
                      {categoryName(item.category_id)}
                      {item.price_aud != null &&
                        ` · ${formatAud(item.price_aud)}`}
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      disabled={!canWrite}
                      className="rounded-md p-2 text-ink-secondary hover:bg-background hover:text-gold disabled:opacity-30 disabled:hover:bg-transparent"
                      aria-label="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteItem(item)}
                      disabled={!canWrite}
                      className="rounded-md p-2 text-ink-secondary hover:bg-background hover:text-error disabled:opacity-30 disabled:hover:bg-transparent"
                      aria-label="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {modalOpen && (
        <MenuItemModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onSaved={() => {
            setModalOpen(false);
            void load();
          }}
          categories={categories}
          item={editingItem}
        />
      )}
    </div>
  );
}
