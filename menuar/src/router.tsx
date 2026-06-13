import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
} from "@tanstack/react-router";
import { LandingPage } from "@/routes/LandingPage";
import { AuthPage } from "@/routes/AuthPage";
import { DashboardLayout } from "@/routes/dashboard/DashboardLayout";
import { DashboardHome } from "@/routes/dashboard/DashboardHome";
import { MenuPage } from "@/routes/dashboard/MenuPage";
import { TablesPage } from "@/routes/dashboard/TablesPage";
import { BillingPage } from "@/routes/dashboard/BillingPage";
import { SettingsPage } from "@/routes/dashboard/SettingsPage";
import { PublicMenuPage } from "@/routes/public/PublicMenuPage";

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

// Dashboard layout (protected) + nested pages.
const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard",
  component: DashboardLayout,
});

const dashboardIndexRoute = createRoute({
  getParentRoute: () => dashboardRoute,
  path: "/",
  component: DashboardHome,
});

const menuRoute = createRoute({
  getParentRoute: () => dashboardRoute,
  path: "menu",
  component: MenuPage,
});

const tablesRoute = createRoute({
  getParentRoute: () => dashboardRoute,
  path: "tables",
  component: TablesPage,
});

const billingRoute = createRoute({
  getParentRoute: () => dashboardRoute,
  path: "billing",
  validateSearch: (
    search: Record<string, unknown>,
  ): { checkout?: "success" | "cancelled" } => {
    const c = search.checkout;
    return c === "success" || c === "cancelled" ? { checkout: c } : {};
  },
  component: BillingPage,
});

const settingsRoute = createRoute({
  getParentRoute: () => dashboardRoute,
  path: "settings",
  component: SettingsPage,
});

// Public, login-free diner menu page. Never gated by auth or billing.
const publicMenuRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/m/$slug/$tableCode",
  component: PublicMenuPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  authRoute,
  publicMenuRoute,
  dashboardRoute.addChildren([
    dashboardIndexRoute,
    menuRoute,
    tablesRoute,
    billingRoute,
    settingsRoute,
  ]),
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
