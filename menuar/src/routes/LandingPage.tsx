import { Link } from "@tanstack/react-router";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { PricingCard } from "@/components/landing/PricingCard";

export function LandingPage() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link to="/" className="text-lg font-bold tracking-tight">
          Menu<span className="text-gold">AR</span>
        </Link>
        <nav className="flex items-center gap-6 text-sm">
          <a
            href="#how-it-works"
            className="hidden text-ink-secondary hover:text-ink-primary sm:block"
          >
            How it works
          </a>
          <a
            href="#pricing"
            className="hidden text-ink-secondary hover:text-ink-primary sm:block"
          >
            Pricing
          </a>
          <Link
            to="/auth"
            search={{ mode: "login" }}
            className="font-medium text-ink-secondary hover:text-ink-primary"
          >
            Log in
          </Link>
        </nav>
      </header>

      <main>
        <Hero />
        <HowItWorks />
        <PricingCard />
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 py-8 text-sm text-ink-secondary sm:flex-row">
          <span>
            Menu<span className="text-gold">AR</span> — Your Dishes, Life-Size On
            The Table
          </span>
          <span>&copy; {new Date().getFullYear()} MenuAR</span>
        </div>
      </footer>
    </div>
  );
}
