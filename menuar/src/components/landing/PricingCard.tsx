import { Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

const FEATURES = [
  "Unlimited menu items & categories",
  "Per-table QR codes",
  "AR on iPhone (AR Quick Look) & Android (Scene Viewer)",
  "Public, login-free diner menu pages",
  "Basic scan analytics",
  "Cancel anytime",
];

export function PricingCard() {
  return (
    <section id="pricing" className="mx-auto max-w-6xl px-6 py-20">
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Simple, flat pricing
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-ink-secondary">
          One plan with everything included. Start free for 14 days.
        </p>
      </div>

      <div className="mx-auto mt-12 max-w-md rounded-2xl border border-gold/40 bg-surface p-8 shadow-[0_0_40px_-12px_rgba(212,175,55,0.4)]">
        <div className="flex items-baseline gap-2">
          <span className="text-5xl font-bold">$149</span>
          <span className="text-ink-secondary">AUD / month</span>
        </div>
        <p className="mt-2 text-sm text-gold">
          14-day free trial · No credit card required
        </p>

        <ul className="mt-8 space-y-3">
          {FEATURES.map((feature) => (
            <li key={feature} className="flex items-start gap-3 text-sm">
              <Check className="mt-0.5 h-5 w-5 shrink-0 text-success" />
              <span className="text-ink-secondary">{feature}</span>
            </li>
          ))}
        </ul>

        <Link
          to="/auth"
          search={{ mode: "signup" }}
          className={buttonVariants({ size: "lg", className: "mt-8 w-full" })}
        >
          Start Free Trial
        </Link>
      </div>
    </section>
  );
}
