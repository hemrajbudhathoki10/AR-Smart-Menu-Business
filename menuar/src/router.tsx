import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
} from "@tanstack/react-router";
import { LandingPage } from "@/routes/LandingPage";
import { AuthPage } from "@/routes/AuthPage";
import { DashboardPage } from "@/routes/DashboardPage";

const rootRoute = createRootRoute({
  component: () => <Outlet />,
  notFoundComponent: NotFound,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: LandingPage,
});

type AuthMode = "signup" | "login";

const authRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/auth",
  validateSearch: (search: Record<string, unknown>): { mode: AuthMode } => {
    const mode = search.mode === "signup" ? "signup" : "login";
    return { mode };
  },
  component: AuthPage,
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard",
  component: DashboardPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  authRoute,
  dashboardRoute,
]);

export const router = createRouter({
  routeTree,
  defaultPreload: "intent",
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-5xl font-bold text-gold">404</p>
      <p className="text-ink-secondary">This page could not be found.</p>
      <a href="/" className="text-sm font-medium text-gold hover:text-gold-hover">
        ← Back to home
      </a>
    </div>
  );
}
