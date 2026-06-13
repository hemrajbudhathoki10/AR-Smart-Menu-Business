import { useState } from "react";
import { Box } from "lucide-react";
import { decideAr } from "@/lib/ar";
import type { MenuItem } from "@/lib/types";
import { ARViewer } from "./ARViewer";

interface ARButtonProps {
  item: MenuItem;
}

const BTN_CLASS =
  "flex w-full items-center justify-center gap-2 rounded-lg bg-gold py-3 font-semibold text-background transition-colors hover:bg-gold-hover";

/**
 * "View on My Table" entry point. Renders the correct AR launcher for the
 * device: a native AR Quick Look anchor on iOS (with USDZ), or an overlay
 * model-viewer (Android Scene Viewer / in-browser 3D fallback) elsewhere.
 * Only render this when item.ar_enabled is true.
 */
export function ARButton({ item }: ARButtonProps) {
  const [open, setOpen] = useState(false);
  const decision = decideAr({
    glbUrl: item.glb_model_url,
    usdzUrl: item.usdz_model_url,
  });

  // iOS + USDZ: launch AR Quick Look directly via an anchor with an <img>
  // child (required by Safari to intercept the link as AR).
  if (decision.mode === "quicklook" && item.usdz_model_url) {
    return (
      <a rel="ar" href={item.usdz_model_url} className={BTN_CLASS}>
        <img
          src={item.photo_url ?? TRANSPARENT_PX}
          alt=""
          width={1}
          height={1}
          className="h-0 w-0"
        />
        <Box className="h-5 w-5" />
        View on My Table
      </a>
    );
  }

  // Everything else: open the model-viewer overlay.
  return (
    <>
      <button type="button" className={BTN_CLASS} onClick={() => setOpen(true)}>
        <Box className="h-5 w-5" />
        View on My Table
      </button>
      {open && (
        <ARViewer
          name={item.name}
          glbUrl={item.glb_model_url}
          usdzUrl={item.usdz_model_url}
          arCapable={decision.arCapable}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

const TRANSPARENT_PX =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
