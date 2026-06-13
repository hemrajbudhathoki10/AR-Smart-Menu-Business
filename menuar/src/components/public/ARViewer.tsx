import { useEffect, useRef, useState } from "react";
import { X, Box, Loader2 } from "lucide-react";
import { loadModelViewer } from "@/lib/ar";

interface ARViewerseProps {
  name: string;
  glbUrl: string | null;
  usdzUrl: string | null;
  /** Whether this device can place the model in real space. */
  arCapable: boolean;
  onClose: () => void;
}

/**
 * Full-screen overlay that renders a <model-viewer> for in-browser 3D and, on
 * AR-capable devices (Android Scene Viewer / iOS Quick Look fallback), exposes
 * a button to place the model in the user's space. Used for every platform
 * except iOS-with-USDZ, which launches AR Quick Look directly via an anchor.
 */
export function ARViewer({
  name,
  glbUrl,
  usdzUrl,
  arCapable,
  onClose,
}: ARViewerseProps) {
  const ref = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);
  const [scriptReady, setScriptReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load the model-viewer web component (only happens on the /m/ route).
  useEffect(() => {
    let active = true;
    loadModelViewer()
      .then(() => active && setScriptReady(true))
      .catch(() => active && setError("Could not load the 3D viewer."));
    return () => {
      active = false;
    };
  }, []);

  // Lock body scroll + Escape to close.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  // Track the model's load event for the loading indicator.
  useEffect(() => {
    const el = ref.current;
    if (!el || !scriptReady) return;
    const onLoad = () => setReady(true);
    const onErr = () => setError("Could not load this 3D model.");
    el.addEventListener("load", onLoad);
    el.addEventListener("error", onErr);
    return () => {
      el.removeEventListener("load", onLoad);
      el.removeEventListener("error", onErr);
    };
  }, [scriptReady]);

  function placeInSpace() {
    const el = ref.current as (HTMLElement & { activateAR?: () => void }) | null;
    el?.activateAR?.();
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <p className="font-medium">{name}</p>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md p-2 text-ink-secondary hover:bg-surface hover:text-ink-primary"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="relative flex-1">
        {scriptReady ? (
          <model-viewer
            ref={ref}
            src={glbUrl ?? undefined}
            ios-src={usdzUrl ?? undefined}
            alt={name}
            camera-controls
            auto-rotate
            ar={arCapable ? true : undefined}
            ar-modes="scene-viewer webxr quick-look"
            shadow-intensity="1"
            style={{ width: "100%", height: "100%", backgroundColor: "#0A0F1E" }}
          />
        ) : null}

        {/* Loading / error overlay */}
        {!ready && !error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-ink-secondary">
            <Loader2 className="h-8 w-8 animate-spin text-gold" />
            <span className="text-sm">Loading 3D model…</span>
          </div>
        )}
        {error && (
          <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
            <p className="text-sm text-error">{error}</p>
          </div>
        )}
      </div>

      {arCapable && (
        <div className="border-t border-border p-4">
          <button
            type="button"
            onClick={placeInSpace}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-gold py-3 font-semibold text-background hover:bg-gold-hover"
          >
            <Box className="h-5 w-5" />
            Place on my table
          </button>
        </div>
      )}
    </div>
  );
}
