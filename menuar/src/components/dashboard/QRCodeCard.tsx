import { useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Download, Trash2 } from "lucide-react";
import type { TableRow } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface QRCodeCardProps {
  table: TableRow;
  slug: string;
  onDelete: (table: TableRow) => void;
  canDelete?: boolean;
}

export function QRCodeCard({
  table,
  slug,
  onDelete,
  canDelete = true,
}: QRCodeCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Absolute URL so the printed QR works from any phone.
  const menuUrl = `${window.location.origin}/m/${slug}/${table.code}`;

  function downloadPng() {
    const canvas = containerRef.current?.querySelector("canvas");
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `menuar-${slug}-${table.code}.png`;
    a.click();
  }

  return (
    <Card className="flex flex-col items-center p-5 text-center">
      <p className="font-semibold">{table.label}</p>
      <p className="mt-0.5 text-xs text-ink-secondary">Code: {table.code}</p>

      {/* White quiet zone improves scan reliability on the dark theme. */}
      <div ref={containerRef} className="mt-4 rounded-lg bg-white p-3">
        <QRCodeCanvas value={menuUrl} size={160} level="M" includeMargin={false} />
      </div>

      <p className="mt-3 max-w-[200px] break-all text-[11px] text-ink-secondary">
        {menuUrl}
      </p>

      <div className="mt-4 flex w-full gap-2">
        <Button
          variant="secondary"
          size="sm"
          className="flex-1"
          onClick={downloadPng}
        >
          <Download className="h-4 w-4" />
          PNG
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(table)}
          disabled={!canDelete}
          aria-label={`Delete ${table.label}`}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
}
