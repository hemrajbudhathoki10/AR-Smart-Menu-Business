import { useEffect, useState } from "react";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { cn, slugify } from "@/lib/utils";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Mode = "signup" | "login";

export function AuthPage() {
  const navigate = useNavigate();
  const search = useSearch({ from: "/auth" });
  const [mode, setMode] = useState<Mode>(search.mode ?? "login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Keep the tab in sync if the URL search param changes (e.g. via nav links).
  useEffect(() => {
    if (search.mode && search.mode !== mode) setMode(search.mode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search.mode]);

  function switchMode(next: Mode) {
    setError(null);
    setMode(next);
    navigate({ to: "/auth", search: { mode: next }, replace: true });
  }

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");

    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);

    if (error) {
      setError(error.message || "Invalid email or password.");
      return;
    }
    navigate({ to: "/dashboard" });
  }

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const businessName = String(form.get("businessName") ?? "").trim();
    const ownerName = String(form.get("ownerName") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const suburb = String(form.get("suburb") ?? "").trim();
    const phone = String(form.get("phone") ?? "").trim();

    setLoading(true);

    // 1. Create the auth user.
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { owner_name: ownerName } },
    });

    if (signUpError) {
      setLoading(false);
      setError(signUpError.message || "Could not create your account.");
      return;
    }

    const user = signUpData.user;
    if (!user) {
      setLoading(false);
      setError(
        "Account created, but email confirmation is enabled. Disable it in " +
          "Supabase Auth settings for the MVP, then log in.",
      );
      return;
    }

    // 2. Create exactly one restaurant row owned by this user.
    const trialEndsAt = new Date();
    trialEndsAt.setDate(trialEndsAt.getDate() + 14);

    const { error: restaurantError } = await supabase.from("restaurants").insert({
      owner_id: user.id,
      business_name: businessName,
      slug: await uniqueSlug(businessName),
      suburb: suburb || null,
      phone: phone || null,
      subscription_status: "trial",
      trial_ends_at: trialEndsAt.toISOString(),
    });

    setLoading(false);

    if (restaurantError) {
      setError(
        `Account created but restaurant setup failed: ${restaurantError.message}`,
      );
      return;
    }

    navigate({ to: "/dashboard" });
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="mx-auto w-full max-w-6xl px-6 py-5">
        <Link to="/" className="text-lg font-bold tracking-tight">
          Menu<span className="text-gold">AR</span>
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 pb-16">
        <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8">
          {/* Tabs */}
          <div className="mb-6 grid grid-cols-2 gap-1 rounded-lg bg-background p-1">
            <TabButton active={mode === "login"} onClick={() => switchMode("login")}>
              Log in
            </TabButton>
            <TabButton
              active={mode === "signup"}
              onClick={() => switchMode("signup")}
            >
              Sign up
            </TabButton>
          </div>

          <h1 className="text-xl font-semibold">
            {mode === "signup"
              ? "Start your 14-day free trial"
              : "Welcome back"}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            {mode === "signup"
              ? "No credit card required."
              : "Log in to manage your AR menu."}
          </p>

          {!isSupabaseConfigured && (
            <p className="mt-4 rounded-lg border border-error/40 bg-error/10 p-3 text-sm text-error">
              Supabase is not configured. Set VITE_SUPABASE_URL and
              VITE_SUPABASE_ANON_KEY in <code>.env.local</code>.
            </p>
          )}

          {error && (
            <p className="mt-4 rounded-lg border border-error/40 bg-error/10 p-3 text-sm text-error">
              {error}
            </p>
          )}

          {mode === "signup" ? (
            <form onSubmit={handleSignup} className="mt-6 space-y-4">
              <Field label="Business name" name="businessName" required />
              <Field label="Your name" name="ownerName" required />
              <Field label="Email" name="email" type="email" required />
              <Field
                label="Password"
                name="password"
                type="password"
                required
                minLength={6}
              />
              <div className="grid grid-cols-2 gap-4">
                <Field label="Suburb" name="suburb" />
                <Field label="Phone" name="phone" type="tel" />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Creating account…" : "Start Free Trial"}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <Field label="Email" name="email" type="email" required />
              <Field
                label="Password"
                name="password"
                type="password"
                required
              />
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Logging in…" : "Log in"}
              </Button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

function TabButton({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-md py-2 text-sm font-medium transition-colors",
        active
          ? "bg-surface text-gold shadow-sm"
          : "text-ink-secondary hover:text-ink-primary",
      )}
    >
      {children}
    </button>
  );
}

function Field({
  label,
  name,
  type = "text",
  ...props
}: {
  label: string;
  name: string;
  type?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} type={type} {...props} />
    </div>
  );
}

/**
 * Derive a slug and ensure uniqueness against existing restaurants. Falls back
 * to a short random suffix on collision (or if the lookup is blocked).
 */
async function uniqueSlug(businessName: string): Promise<string> {
  const base = slugify(businessName);
  const { data } = await supabase
    .from("restaurants")
    .select("slug")
    .eq("slug", base)
    .maybeSingle();

  if (!data) return base;
  return `${base}-${Math.random().toString(36).slice(2, 6)}`;
}
