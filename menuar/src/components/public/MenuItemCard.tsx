import { ImageOff } from "lucide-react";
import { formatAud } from "@/lib/utils";
import type { MenuItem } from "@/lib/types";
import { ARButton } from "./ARButton";

interface MenuItemCardProps {
  item: MenuItem;
}

/** Diner-facing menu card: photo, name, description, price, tags, AR button. */
export function MenuItemCard({ item }: MenuItemCardProps) {
  const showAr =
    item.ar_enabled && Boolean(item.glb_model_url || item.usdz_model_url);

  return (
    <article className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="relative aspect-[4/3] w-full bg-background">
        {item.photo_url ? (
          <img
            src={item.photo_url}
            alt={item.name}
            loading="lazy"
            className="h-full w-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-ink-secondary">
            <ImageOff className="h-8 w-8" />
          </div>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-semibold leading-tight">{item.name}</h3>
          {item.price_aud != null && (
            <span className="shrink-0 font-semibold text-gold">
              {formatAud(item.price_aud)}
            </span>
          )}
        </div>

        {item.description && (
          <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
            {item.description}
          </p>
        )}

        {item.dietary_tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {item.dietary_tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-border px-2 py-0.5 text-[11px] font-medium text-ink-secondary"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {showAr && (
          <div className="mt-4">
            <ARButton item={item} />
          </div>
        )}
      </div>
    </article>
  );
}
