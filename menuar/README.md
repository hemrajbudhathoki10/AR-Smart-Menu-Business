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

Stripe keys are added in Chunk 4. The Stripe **secret** key is never placed in
any `VITE_*` variable or shipped to the browser.

### Supabase setup

1. Create a Supabase project.
2. In the SQL Editor, run [`supabase/001_initial_schema.sql`](supabase/001_initial_schema.sql)
   to create the schema and Row Level Security policies.
3. For the MVP, turn **off** email confirmation: Auth → Providers → Email →
   "Confirm email" OFF (so signup can immediately create the restaurant row and
   redirect to the dashboard).

## Build order

This project is built in 4 chunks (see `../docs/implementation.md` §12):

- **Chunk 1 — Foundation** *(current)*: project setup + schema/RLS, landing page,
  auth pages.
- Chunk 2 — Dashboard core: shell, menu CRUD, tables & QR codes.
- Chunk 3 — The AR magic: public `/m/[slug]/[tableCode]` diner page + AR.
- Chunk 4 — Finish line: billing, settings, seed data, final test checklist.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build |
| `npm run typecheck` | Type-check without emitting |
