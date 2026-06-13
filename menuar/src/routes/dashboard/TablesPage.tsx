import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useRestaurant } from "@/lib/RestaurantContext";
import type { TableRow } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { QRCodeCard } from "@/components/dashboard/QRCodeCard";
import { PageHeader } from "./DashboardLayout";

/** Short, unambiguous, URL-safe table code (no 0/O/1/I/L). */
function generateCode(len = 8): string {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < len; i++) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}

export function TablesPage() {
  const { restaurant, canWrite } = useRestaurant();
  const [tables, setTables] = useState<TableRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("tables")
      .select("*")
      .eq("restaurant_id", restaurant.id)
      .order("created_at", { ascending: true });
    setTables((data as TableRow[]) ?? []);
    setLoading(false);
  }, [restaurant.id]);

  useEffect(() => {
    void load();
  }, [load]);

  async function addTable(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const trimmed = label.trim() || `Table ${tables.length + 1}`;
    setBusy(true);

    // Retry on the (unlikely) unique-code collision.
    let lastError: string | null = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      const { error } = await supabase.from("tables").insert({
        restaurant_id: restaurant.id,
        label: trimmed,
        code: generateCode(),
      });
      if (!error) {
        lastError = null;
        break;
      }
      lastError = error.message;
      if (!error.message.toLowerCase().includes("duplicate")) break;
    }

    setBusy(false);
    if (lastError) {
      setError(lastError);
      return;
    }
    setLabel("");
    void load();
  }

  async function deleteTable(table: TableRow) {
    // scans.table_id is ON DELETE SET NULL — scan history is preserved.
    if (
      !window.confirm(
        `Delete “${table.label}”? Its QR code will stop working. Scan history is kept.`,
      )
    ) {
      return;
    }
    await supabase.from("tables").delete().eq("id", table.id);
    void load();
  }

  return (
    <div>
      <PageHeader
        title="Tables & QR Codes"
        description="Each table gets a unique QR code that opens your menu."
      />

      <div className="space-y-6 p-8">
        <Card className="p-6">
          <h2 className="text-lg font-semibold">Add a table</h2>
          <form onSubmit={addTable} className="mt-3 flex gap-2">
            <Input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder={`Table ${tables.length + 1}`}
              disabled={!canWrite}
            />
            <Button type="submit" disabled={busy || !canWrite}>
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </form>
          {error && <p className="mt-2 text-sm text-error">{error}</p>}
        </Card>

        {loading ? (
          <p className="text-sm text-ink-secondary">Loading…</p>
        ) : tables.length === 0 ? (
          <Card className="p-10 text-center">
            <p className="text-ink-secondary">
              No tables yet. Add one above to generate its QR code.
            </p>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {tables.map((table) => (
              <QRCodeCard
                key={table.id}
                table={table}
                slug={restaurant.slug}
                onDelete={deleteTable}
                canDelete={canWrite}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
