import { useEffect } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/lib/supabase";
import { useSession } from "@/lib/useSession";
import { Button } from "@/components/ui/button";

/**
 * Chunk 1 placeholder dashboard. It exists so that auth has a real redirect
 * target and the protected-route guard can be verified end-to-end. The full
 * dashboard shell (sidebar, stats, trial status) is built in Chunk 2.
 */
export function DashboardPage() {
  const navigate = useNavigate();
  const { session, loading } = useSession();

  useEffect(() => {
    if (!loading && !session) {
      navigate({ to: "/auth", search: { mode: "login" }, replace: true });
    }
  }, [loading, session, navigate]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-ink-secondary">
        Loading…
      </div>
    );
  }

  if (!session) return null; // redirect in flight

  async function handleSignOut() {
    await supabase.auth.signOut();
    navigate({ to: "/auth", search: { mode: "login" }, replace: true });
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b border-border px-6 py-4">
        <Link to="/" className="text-lg font-bold tracking-tight">
          Menu<span className="text-gold">AR</span>
        </Link>
        <Button variant="ghost" size="sm" onClick={handleSignOut}>
          Sign out
        </Button>
      </header>

      <main className="mx-auto w-full max-w-3xl px-6 py-16">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="mt-2 text-ink-secondary">
          You are signed in as{" "}
          <span className="text-ink-primary">{session.user.email}</span>.
        </p>
        <p className="mt-6 rounded-lg border border-border bg-surface p-4 text-sm text-ink-secondary">
          The full dashboard (menu management, tables &amp; QR codes, billing,
          settings) is built in Chunk 2. This placeholder confirms the protected
          route and auth redirect work.
        </p>
      </main>
    </div>
  );
}
