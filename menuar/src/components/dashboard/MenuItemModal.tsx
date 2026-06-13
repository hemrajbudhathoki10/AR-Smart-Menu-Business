import { useState } from "react";
import { ImageOff } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useRestaurant } from "@/lib/RestaurantContext";
import { cn } from "@/lib/utils";
import { DIETARY_TAGS, type Category, type MenuItem } from "@/lib/types";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

interface MenuItemModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  categories: Category[];
  /** Item to edit, or null to create a new one. */
  item: MenuItem | null;
}

export function MenuItemModal({
  open,
  onClose,
  onSaved,
  categories,
  item,
}: MenuItemModalProps) {
  const { restaurant } = useRestaurant();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Controlled fields that need live UI (preview, toggles, tags).
  const [photoUrl, setPhotoUrl] = useState(item?.photo_url ?? "");
  const [tags, setTags] = useState<string[]>(item?.dietary_tags ?? []);
  const [arEnabled, setArEnabled] = useState(item?.ar_enabled ?? false);
  const [isAvailable, setIsAvailable] = useState(item?.is_available ?? true);

  function toggleTag(tag: string) {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);

    const name = String(form.get("name") ?? "").trim();
    if (!name) {
      setError("Name is required.");
      return;
    }

    const priceRaw = String(form.get("price_aud") ?? "").trim();
    let price: number | null = null;
    if (priceRaw !== "") {
      price = Number(priceRaw);
      if (Number.isNaN(price) || price < 0) {
        setError("Price must be a non-negative number.");
        return;
      }
    }

    const categoryId = String(form.get("category_id") ?? "");

    const payload = {
      restaurant_id: restaurant.id,
      name,
      description: String(form.get("description") ?? "").trim() || null,
      price_aud: price,
      category_id: categoryId || null,
      photo_url: photoUrl.trim() || null,
      glb_model_url: String(form.get("glb_model_url") ?? "").trim() || null,
      usdz_model_url: String(form.get("usdz_model_url") ?? "").trim() || null,
      ar_enabled: arEnabled,
      is_available: isAvailable,
      dietary_tags: tags,
    };

    setSaving(true);
    const query = item
      ? supabase.from("menu_items").update(payload).eq("id", item.id)
      : supabase.from("menu_items").insert(payload);
    const { error } = await query;
    setSaving(false);

    if (error) {
      setError(error.message);
      return;
    }
    onSaved();
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={item ? "Edit menu item" : "Add menu item"}
      description="Changes appear on your public menu immediately."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p className="rounded-lg border border-error/40 bg-error/10 p-3 text-sm text-error">
            {error}
          </p>
        )}

        <div>
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" defaultValue={item?.name ?? ""} required />
        </div>

        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            name="description"
            defaultValue={item?.description ?? ""}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="price_aud">Price (AUD)</Label>
            <Input
              id="price_aud"
              name="price_aud"
              type="number"
              min="0"
              step="0.01"
              defaultValue={item?.price_aud ?? ""}
              placeholder="0.00"
            />
          </div>
          <div>
            <Label htmlFor="category_id">Category</Label>
            <Select
              id="category_id"
              name="category_id"
              defaultValue={item?.category_id ?? ""}
            >
              <option value="">Uncategorised</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {/* Dietary tags */}
        <div>
          <Label>Dietary tags</Label>
          <div className="flex flex-wrap gap-2">
            {DIETARY_TAGS.map((tag) => {
              const active = tags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                    active
                      ? "border-gold bg-gold/15 text-gold"
                      : "border-border text-ink-secondary hover:text-ink-primary",
                  )}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* Photo URL + live preview */}
        <div>
          <Label htmlFor="photo_url">Photo URL</Label>
          <Input
            id="photo_url"
            name="photo_url"
            value={photoUrl}
            onChange={(e) => setPhotoUrl(e.target.value)}
            placeholder="https://…"
          />
          <div className="mt-2 flex h-32 items-center justify-center overflow-hidden rounded-lg border border-border bg-background">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt="Preview"
                className="h-full w-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            ) : (
              <div className="flex flex-col items-center gap-1 text-ink-secondary">
                <ImageOff className="h-6 w-6" />
                <span className="text-xs">No photo</span>
              </div>
            )}
          </div>
        </div>

        {/* AR model URLs */}
        <div>
          <Label htmlFor="glb_model_url">GLB model URL (Android AR)</Label>
          <Input
            id="glb_model_url"
            name="glb_model_url"
            defaultValue={item?.glb_model_url ?? ""}
            placeholder="https://….glb"
          />
        </div>
        <div>
          <Label htmlFor="usdz_model_url">USDZ model URL (iPhone AR)</Label>
          <Input
            id="usdz_model_url"
            name="usdz_model_url"
            defaultValue={item?.usdz_model_url ?? ""}
            placeholder="https://….usdz"
          />
        </div>

        {/* Toggles */}
        <div className="flex items-center justify-between rounded-lg border border-border p-3">
          <div>
            <p className="text-sm font-medium">AR enabled</p>
            <p className="text-xs text-ink-secondary">
              Show “View on My Table” for this dish.
            </p>
          </div>
          <Switch checked={arEnabled} onChange={setArEnabled} />
        </div>
        <div className="flex items-center justify-between rounded-lg border border-border p-3">
          <div>
            <p className="text-sm font-medium">Available</p>
            <p className="text-xs text-ink-secondary">
              Unavailable items are hidden from diners.
            </p>
          </div>
          <Switch checked={isAvailable} onChange={setIsAvailable} />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : item ? "Save changes" : "Add item"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
