import { useState } from "react";
import { ChevronUp, ChevronDown, Pencil, Trash2, Check, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useRestaurant } from "@/lib/RestaurantContext";
import type { Category } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface CategoryManagerProps {
  categories: Category[];
  onChanged: () => void;
  canWrite: boolean;
}

export function CategoryManager({
  categories,
  onChanged,
  canWrite,
}: CategoryManagerProps) {
  const { restaurant } = useRestaurant();
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [busy, setBusy] = useState(false);

  async function addCategory(e: React.FormEvent) {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;
    setBusy(true);
    const sortOrder = categories.length
      ? Math.max(...categories.map((c) => c.sort_order)) + 1
      : 0;
    await supabase.from("categories").insert({
      restaurant_id: restaurant.id,
      name,
      sort_order: sortOrder,
    });
    setNewName("");
    setBusy(false);
    onChanged();
  }

  async function saveEdit(id: string) {
    const name = editName.trim();
    if (!name) return;
    await supabase.from("categories").update({ name }).eq("id", id);
    setEditingId(null);
    onChanged();
  }

  async function remove(id: string) {
    // menu_items.category_id is ON DELETE SET NULL, so items are preserved.
    if (
      !window.confirm(
        "Delete this category? Its menu items are kept and become uncategorised.",
      )
    ) {
      return;
    }
    await supabase.from("categories").delete().eq("id", id);
    onChanged();
  }

  /** Swap sort_order with the adjacent category. */
  async function move(index: number, dir: -1 | 1) {
    const target = categories[index + dir];
    const current = categories[index];
    if (!target) return;
    await Promise.all([
      supabase
        .from("categories")
        .update({ sort_order: target.sort_order })
        .eq("id", current.id),
      supabase
        .from("categories")
        .update({ sort_order: current.sort_order })
        .eq("id", target.id),
    ]);
    onChanged();
  }

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold">Categories</h2>
      <p className="mt-1 text-sm text-ink-secondary">
        Group your menu items. Reorder to control how they appear to diners.
      </p>

      <form onSubmit={addCategory} className="mt-4 flex gap-2">
        <Input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="e.g. Mains, Drinks, Desserts"
          disabled={!canWrite}
        />
        <Button type="submit" disabled={busy || !canWrite || !newName.trim()}>
          Add
        </Button>
      </form>

      <ul className="mt-4 divide-y divide-border">
        {categories.length === 0 && (
          <li className="py-3 text-sm text-ink-secondary">
            No categories yet.
          </li>
        )}
        {categories.map((cat, i) => (
          <li key={cat.id} className="flex items-center gap-2 py-2.5">
            <div className="flex flex-col">
              <button
                type="button"
                onClick={() => move(i, -1)}
                disabled={!canWrite || i === 0}
                className="text-ink-secondary hover:text-gold disabled:opacity-30"
                aria-label="Move up"
              >
                <ChevronUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => move(i, 1)}
                disabled={!canWrite || i === categories.length - 1}
                className="text-ink-secondary hover:text-gold disabled:opacity-30"
                aria-label="Move down"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>

            {editingId === cat.id ? (
              <>
                <Input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="h-9"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => saveEdit(cat.id)}
                  className="text-success hover:opacity-80"
                  aria-label="Save"
                >
                  <Check className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="text-ink-secondary hover:text-ink-primary"
                  aria-label="Cancel"
                >
                  <X className="h-5 w-5" />
                </button>
              </>
            ) : (
              <>
                <span className="flex-1 text-sm">{cat.name}</span>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(cat.id);
                    setEditName(cat.name);
                  }}
                  disabled={!canWrite}
                  className="text-ink-secondary hover:text-gold disabled:opacity-30"
                  aria-label="Edit"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => remove(cat.id)}
                  disabled={!canWrite}
                  className="text-ink-secondary hover:text-error disabled:opacity-30"
                  aria-label="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}
