import { Link } from "@tanstack/react-router";
import { buttonVariants } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Soft gold glow backdrop */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(212,175,55,0.18),transparent_70%)]"
      />
      <div className="relative mx-auto max-w-4xl px-6 pb-20 pt-24 text-center sm:pt-32">
        <span className="inline-flex items-center rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-medium text-gold">
          No app download · Works on iPhone &amp; Android
        </span>
        <h1 className="text-balance mt-6 text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
          Your Dishes, <span className="text-gold">Life-Size</span> On The Table
        </h1>
        <p className="text-balance mx-auto mt-6 max-w-2xl text-lg text-ink-secondary">
          MenuAR turns your menu into an augmented reality experience. Diners scan
          a QR code at their table, tap a dish, and see it appear life-size on
          their table — straight from the phone camera, no app required.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/auth"
            search={{ mode: "signup" }}
            className={buttonVariants({ size: "lg" })}
          >
            Start Free Trial
          </Link>
          <a
            href="#how-it-works"
            className="text-sm font-medium text-ink-secondary hover:text-ink-primary"
          >
            See how it works ↓
          </a>
        </div>
        <p className="mt-4 text-sm text-ink-secondary">
          14-day free trial · No credit card required
        </p>
      </div>
    </section>
  );
}
