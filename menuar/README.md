# MenuAR

AR digital menu SaaS — restaurant owners manage a menu via a dashboard; diners
scan a per-table QR code and view dishes life-size in AR on their phone, with no
app download and no login.

See [`../docs`](../docs) for the full product spec (idea, plan, PRD,
implementation).

## Stack

React · Vite · TypeScript · Tailwind CSS · shadcn-style UI · TanStack Router ·
Supabase (Auth + Postgres + RLS) · Stripe (billing) · Google model-viewer (AR) ·
qrcode.react.

## Local development

```bash
npm install
cp .env.local.example .env.local   # then fill in your Supabase values
npm run dev
```

### Environment variables (`.env.local`)

| Var | Notes |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon (public) key — client-safe |

The Stripe **secret** key is never placed in any `VITE_*` variable or shipped to
the browser — all Stripe calls happen in Supabase Edge Functions (see below).

### Supabase setup

1. Create a Supabase project.
2. In the SQL Editor, run [`supabase/001_initial_schema.sql`](supabase/001_initial_schema.sql)
   to create the schema and Row Level Security policies.
3. For the MVP, turn **off** email confirmation: Auth → Providers → Email →
   "Confirm email" OFF (so signup can immediately create the restaurant row and
   redirect to the dashboard).
4. *(Optional, for demos)* Sign up once with `demo@menuar.app`, then run
   [`supabase/002_seed_demo.sql`](supabase/002_seed_demo.sql) to seed the
   Lumen Bistro demo (Artisan Pizza + Tables 1–3, public menu at `/m/demo/...`).

### Stripe / billing (Edge Functions)

Stripe is integrated server-side so the secret key never reaches the browser.
Three Deno Edge Functions live in [`supabase/functions`](supabase/functions):

| Function | Purpose | `verify_jwt` |
| --- | --- | --- |
| `create-checkout-session` | Starts Checkout for the $149 AUD/month plan | true |
| `create-portal-session` | Opens the Stripe Customer Portal | true |
| `stripe-webhook` | Syncs subscription status into `restaurants` | **false** |

Setup:

1. In Stripe, create a recurring **$149 AUD/month** price; note its `price_…` id.
2. Set the function secrets (see [`supabase/functions/.env.example`](supabase/functions/.env.example)):
   ```bash
   supabase secrets set --env-file supabase/functions/.env.example
   # STRIPE_SECRET_KEY, STRIPE_PRICE_ID, STRIPE_WEBHOOK_SECRET, APP_URL, …
   ```
3. Deploy: `supabase functions deploy create-checkout-session create-portal-session stripe-webhook`
4. Add a Stripe webhook endpoint pointing at the deployed `stripe-webhook`
   URL, subscribed to `checkout.session.completed` and
   `customer.subscription.*`; put its signing secret in `STRIPE_WEBHOOK_SECRET`.

Trial/billing behaviour: a new signup gets a 14-day trial. When the trial
expires with no active subscription, **dashboard write actions are locked**
(read-only dashboard) — but the public `/m/` menu pages stay live always.

## Build order

This project is built in 4 chunks (see `../docs/implementation.md` §12):

- **Chunk 1 — Foundation** ✅: project setup + schema/RLS, landing page, auth.
- **Chunk 2 — Dashboard core** ✅: shell, menu CRUD, tables & QR codes.
- **Chunk 3 — The AR magic** ✅: public `/m/[slug]/[tableCode]` diner page + AR.
- **Chunk 4 — Finish line** ✅: billing, settings, seed data, test checklist.

## Final test checklist (PRD §6)

Run against a deployed Supabase project (and Stripe in test mode) on real
devices:

- [ ] `npm run dev` runs successfully inside `menuar/`.
- [ ] `/m/demo/DEMOTBL1` opens on a phone browser and shows the Artisan Pizza
      card with photo and price.
- [ ] Tapping "View on My Table" launches AR successfully.
- [ ] Android Chrome: GLB model opens via Google Scene Viewer.
- [ ] iPhone Safari: USDZ model opens via AR Quick Look.
- [ ] `/dashboard` redirects to `/auth` when accessed while logged out.
- [ ] `/m/` pages never require login, under any account or billing state.
- [ ] After trial expiry with no subscription, dashboard create/edit/delete is
      locked while `/m/` pages remain fully functional.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build |
| `npm run typecheck` | Type-check without emitting |
