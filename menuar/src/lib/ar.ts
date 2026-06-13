/**
 * Device detection + AR strategy for the public diner menu (/m/) route.
 *
 * Strategy per platform (PRD §3.7 / implementation §9):
 *   - iPhone Safari + USDZ present  -> AR Quick Look via <a rel="ar" href=usdz>
 *   - Android Chrome                -> model-viewer + Scene Viewer (GLB)
 *   - iPhone Safari, USDZ missing   -> model-viewer browser 3D view (no AR)
 *   - Anything else (desktop, etc.) -> model-viewer browser 3D view (no AR)
 */

export type Platform = "ios" | "android" | "other";

export function getPlatform(): Platform {
  if (typeof navigator === "undefined") return "other";
  const ua = navigator.userAgent;

  // iPadOS 13+ reports as Macintosh but is touch-capable.
  const iOSLike =
    /iPad|iPhone|iPod/.test(ua) ||
    (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
  if (iOSLike) return "ios";

  if (/Android/.test(ua)) return "android";
  return "other";
}

export type ArMode =
  | "quicklook" // iOS AR Quick Look via <a rel="ar">
  | "scene-viewer" // Android AR via model-viewer/Scene Viewer
  | "viewer-3d"; // in-browser 3D only, no AR launch

export interface ArDecision {
  mode: ArMode;
  /** True when the user can actually place the model in their space. */
  arCapable: boolean;
}

/** Decide how to present a given item's models on the current device. */
export function decideAr(opts: {
  glbUrl: string | null;
  usdzUrl: string | null;
}): ArDecision {
  const platform = getPlatform();

  if (platform === "ios") {
    return opts.usdzUrl
      ? { mode: "quicklook", arCapable: true }
      : { mode: "viewer-3d", arCapable: false };
  }

  if (platform === "android") {
    // Scene Viewer needs a GLB; without one, fall back to 3D (if usdz only) .
    return opts.glbUrl
      ? { mode: "scene-viewer", arCapable: true }
      : { mode: "viewer-3d", arCapable: false };
  }

  return { mode: "viewer-3d", arCapable: false };
}

// ---------------------------------------------------------------------------
// model-viewer CDN loader — injected lazily, ONLY on the /m/ route.
// ---------------------------------------------------------------------------

const MODEL_VIEWER_SRC =
  "https://cdn.jsdelivr.net/npm/@google/model-viewer@3.5.0/dist/model-viewer.min.js";

let loaderPromise: Promise<void> | null = null;

/** Inject the model-viewer web component script once; resolve when ready. */
export function loadModelViewer(): Promise<void> {
  if (typeof document === "undefined") return Promise.resolve();
  if (customElements.get("model-viewer")) return Promise.resolve();
  if (loaderPromise) return loaderPromise;

  loaderPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      "script[data-model-viewer]",
    );
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("load failed")));
      return;
    }
    const script = document.createElement("script");
    script.type = "module";
    script.src = MODEL_VIEWER_SRC;
    script.dataset.modelViewer = "true";
    script.addEventListener("load", () => resolve());
    script.addEventListener("error", () =>
      reject(new Error("Failed to load model-viewer")),
    );
    document.head.appendChild(script);
  });

  return loaderPromise;
}
