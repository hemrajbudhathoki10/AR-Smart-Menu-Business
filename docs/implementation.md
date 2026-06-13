# MenuAR — Architecture, Database, APIs & Build Steps

`implementation.md`

## 1. Tech Stack

- **Frontend:** React + Tailwind CSS + shadcn/ui
- **Routing:** TanStack Router
- **Backend / DB:** Supabase (Auth + Postgres + Storage + Row Level Security)
- **Billing:** Stripe — $149 AUD/month subscription, 14-day free trial
- **AR rendering:** Google model-viewer web component via CDN
- **QR codes:** qrcode.react

## 2. Design System

| Token | Value |
| --- | --- |
| Background | #0A0F1E (dark navy) |
| Surface / cards | #111827 |
| Primary accent | #D4AF37 (gold) |
| Hover gold | #F0C040 |
| Text primary | #FFFFFF |
| Text secondary | #9CA3AF |
| Border | #1F2937 |
| Success | #10B981 |
| Error | #EF4444 |

## 3. Database Schema (Supabase / Postgres)

All tables created via `001_initial_schema.sql` in the Supabase SQL Editor.

### 3.1 restaurants

- `id` (uuid, PK, default `gen_random_uuid()`)
- `owner_id` (uuid, FK → `auth.users`, not null)
- `business_name` (text, not null), `slug` (text, unique, not null)
- `suburb` (text), `phone` (text), `logo_url` (text)
- `trial_ends_at` (timestamptz)
- `stripe_customer_id` (text), `stripe_subscription_id` (text)
- `subscription_status` (text, default `'trial'`)
- `created_at` (timestamptz, default `now()`)

### 3.2 categories

- `id` (uuid, PK), `restaurant_id` (uuid, FK → `restaurants`, on delete cascade)
- `name` (text, not null), `sort_order` (int, default 0), `created_at` (timestamptz)

### 3.3 menu_items

- `id` (uuid, PK), `restaurant_id` (FK → `restaurants`, cascade), `category_id` (FK → `categories`, on delete set null)
- `name` (text, not null), `description` (text), `price_aud` (numeric(10,2))
- `photo_url` (text), `glb_model_url` (text), `usdz_model_url` (text)
- `ar_enabled` (boolean, default false)
- `dietary_tags` (text[], default `'{}'`)
- `is_available` (boolean, default true), `sort_order` (int, default 0), `created_at` (timestamptz)

### 3.4 tables

- `id` (uuid, PK), `restaurant_id` (FK → `restaurants`, cascade)
- `label` (text, not null), `code` (text, unique, not null), `created_at` (timestamptz)

### 3.5 scans

- `id` (uuid, PK), `table_id` (FK → `tables`, on delete set null), `restaurant_id` (FK → `restaurants`, cascade)
- `scanned_at` (timestamptz, default `now()`), `user_agent` (text), `created_at` (timestamptz)

## 4. Row Level Security Policies

RLS enabled on: `restaurants`, `categories`, `menu_items`, `tables`, `scans`

- **owner_restaurants:** owners (`auth.uid() = owner_id`) have full access to their restaurant row
- **owner_categories / owner_menu_items / owner_tables:** owners have full access where `restaurant_id` belongs to a restaurant they own
- **public_read_restaurants:** anyone can SELECT restaurants (needed for `/m/` pages by slug)
- **public_read_categories:** anyone can SELECT categories
- **public_read_menu_items:** anyone can SELECT `menu_items` where `is_available = true`
- **public_insert_scans:** anyone can INSERT into scans (with check true) — enables anonymous scan logging

## 5. API / Data Access Routes

All data access is via the Supabase client SDK (no separate custom API server for MVP).

| Route | Auth | Data operations |
| --- | --- | --- |
| `/` | Public | Static content only |
| `/auth` | Public | Supabase Auth signup/login; insert restaurants row on signup |
| `/dashboard` | Owner (protected) | Select own restaurant, counts of menu items/tables/scans |
| `/dashboard/menu` | Owner (protected) | CRUD on categories and menu_items scoped to own restaurant_id |
| `/dashboard/tables` | Owner (protected) | CRUD on tables scoped to own restaurant_id; generate QR via qrcode.react |
| `/dashboard/billing` | Owner (protected) | Read subscription_status/trial_ends_at; Stripe Checkout + Customer Portal session calls |
| `/dashboard/settings` | Owner (protected) | Update restaurants profile fields; Supabase Auth password change |
| `/m/[slug]/[tableCode]` | Public, never login | Select restaurant by slug, categories, available menu_items; insert scans row on load |

## 6. Auth Flow

- **Signup:** Supabase Auth creates the user; on success, create a row in `restaurants` with `owner_id = new user id`, `business_name`, `slug` (derived from business name), `suburb`, `phone`, `subscription_status = 'trial'`, `trial_ends_at = now() + 14 days`
- **Login:** Supabase Auth sign-in; on success redirect to `/dashboard`
- **Session/protected routes:** `/dashboard/*` checks for an active Supabase session; redirects to `/auth` if absent
- **Password change:** handled in `/dashboard/settings` via Supabase Auth update user

## 7. Folder Structure

```
menuar/
  src/routes/        — TanStack Router route definitions (/, /auth, /dashboard, /dashboard/menu, /dashboard/tables, /dashboard/billing, /dashboard/settings, /m/$slug/$tableCode)
  src/components/     — shared UI (shadcn/ui-based), layout/sidebar, menu item modal, QR display
  src/lib/supabase.ts — Supabase client init
  src/lib/ar.ts       — device detection + AR trigger logic
  src/styles/         — Tailwind config with design tokens
  supabase/001_initial_schema.sql — schema + RLS
  .env.local          — environment variables
```

## 8. Component Structure (high level)

- **Landing:** Hero, HowItWorks, PricingCard, CTAButton
- **Auth:** AuthTabs (Signup/Login), SignupForm, LoginForm
- **Dashboard:** SidebarNav, DashboardHome (stats + trial status)
- **Menu:** CategoryList, MenuItemTable, MenuItemModal (form with photo/GLB/USDZ fields, dietary tag multi-select, AR/available toggles)
- **Tables:** TableList, AddTableForm, QRCodeCard (qrcode.react + PNG download), DeleteTableDialog
- **Public menu:** MenuPageLayout, MenuItemCard, ARButton, ARViewer (model-viewer wrapper)
- **Billing:** SubscriptionStatusCard, TrialCountdown, CheckoutButton, CustomerPortalButton
- **Settings:** ProfileForm, PasswordChangeForm

## 9. AR Implementation Details

- model-viewer CDN script is loaded only on the `/m/[slug]/[tableCode]` route, not globally
- Device detection via user agent: distinguish iPhone Safari vs Android Chrome
- iPhone Safari with `usdz_model_url` present: render `<a rel="ar" href="[usdz_url]">` for AR Quick Look
- Android Chrome: render `<model-viewer>` with `src = glb_model_url` and `ar-modes="scene-viewer webxr quick-look"`
- iPhone Safari with `usdz_model_url` empty: fall back to `<model-viewer>` browser 3D view (no AR launch)
- "View on My Table" button rendered only when `menu_items.ar_enabled = true`
- Loading indicator shown until the model-viewer load event fires

## 10. Integrations

- **Supabase:** Auth, Postgres, Storage (for logos/photos if hosted), RLS
- **Stripe:** Checkout Session for $149 AUD/month subscription with 14-day trial; Customer Portal for self-serve management; webhook (future) to sync `subscription_status`
- **model-viewer (Google):** via CDN script tag, loaded conditionally on `/m/` route
- **qrcode.react:** for generating per-table QR codes, with PNG export/download

## 11. Deployment Plan

- **Local dev:** `npm run dev` inside `menuar/`
- **Environment variables (.env.local):** `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (Stripe keys added in Chunk 4, secret key server-side only)
- **Supabase setup:** turn off email confirmation (Auth > Providers > Email > Confirm email OFF) for MVP; run `001_initial_schema.sql` in SQL Editor
- **Stripe:** configure product/price for $149 AUD/month with 14-day trial; never expose secret key in frontend
- **Hosting:** deploy frontend to a static/Vite-compatible host (e.g., Vercel/Netlify); Supabase remains the backend
- **Post-deploy checks:** verify logs, confirm `/m/` pages load on real devices, monitor scan inserts

## 12. Build Order (4 Chunks)

**Chunk 1 — Foundation**

- Step 1: Project setup + Supabase schema with RLS (run `001_initial_schema.sql`)
- Step 2: Landing page (`/`)
- Step 3: Auth pages (`/auth`) — signup creates restaurant row, login redirects to `/dashboard`

**Chunk 2 — Dashboard Core**

- Step 4: Dashboard shell and navigation (`/dashboard`), protected route
- Step 5: Menu management CRUD (`/dashboard/menu`) — categories + menu items with modal form
- Step 6: Tables and QR code management (`/dashboard/tables`)

**Chunk 3 — The AR Magic**

- Step 7: Public AR diner menu page (`/m/[slug]/[tableCode]`) — data fetch, scan logging, menu UI, AR behaviour for iPhone Safari and Android Chrome

**Chunk 4 — Finish Line**

- Step 8: Billing (`/dashboard/billing`) — Stripe Checkout + Customer Portal, trial countdown, lock dashboard writes after trial expiry, keep `/m/` live always
- Step 9: Settings (`/dashboard/settings`) — profile edit, password change
- Step 10: Seed demo data — Lumen Bistro, Artisan Pizza, Tables 1–3
- Step 11: Final test checklist (see PRD section 6)

## 13. Core Constraints (Apply Throughout)

- AR must work on both iPhone Safari and Android Chrome
- `/m/` pages never require login — ever, under any circumstance
- No ordering or cart system in this version
- All prices in AUD
- Stripe secret key is never exposed in frontend code

## 14. Working Process Notes

- Build strictly in the 4-chunk order above; do not build features from a later chunk early
- At the end of each chunk, request a compact technical handoff note (project structure, env vars, schema/RLS summary, decisions made, what is ready for the next chunk)
- Paste the previous chunk's handoff note at the start of the next chunk's prompt
- Never start a new session mid-chunk — context will be lost
- If a generation step goes wrong, request "undo the last change" or describe exactly what went wrong before continuing
