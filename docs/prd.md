# MenuAR — Product Requirements Document

`prd.md`

## 1. Overview

MenuAR is a SaaS web application where restaurant owners manage an AR digital menu via a dashboard. Diners scan a QR code at their table, the browser opens instantly, they see the menu as a card, tap a dish, and the 3D model appears on their physical table through their phone camera. No app download is required.

## 2. Roles & Permissions

| Role | Access |
| --- | --- |
| Restaurant owner (authenticated) | Full read/write access to their own restaurant, categories, menu items, and tables only (enforced via RLS) |
| Diner (unauthenticated/public) | Read-only access to available menu items, categories, and restaurant info for any restaurant; can trigger scan log inserts |

There are no admin or staff sub-roles in this version — one owner account per restaurant.

## 3. Functional Requirements

### 3.1 Landing Page (`/`)

- Display hero headline "Your Dishes, Life-Size On The Table" and supporting subtext
- Display a "How It Works" section with 3 steps
- Display pricing: $149 AUD/month, 14-day free trial, no credit card required
- Primary CTA button "Start Free Trial" links to `/auth`
- **Acceptance criteria:** page loads without authentication; CTA navigates to `/auth`

### 3.2 Authentication (`/auth`)

- Single page with tab toggle between Signup and Login
- Signup fields: business name, owner name, email, password, suburb, phone
- On successful signup: create a `restaurants` record linked to the new user (`owner_id`), then redirect to `/dashboard`
- Login fields: email, password; on success redirect to `/dashboard`
- Edge cases: duplicate email on signup shows a clear error; invalid login shows a clear error; empty required fields are blocked client-side
- **Acceptance criteria:** a new signup always results in exactly one restaurant record owned by that user; login with valid credentials always reaches `/dashboard`

### 3.3 Dashboard Shell (`/dashboard`)

- Protected route: unauthenticated users are redirected to `/auth`
- Sidebar navigation (dark navy, gold active state) with items: Dashboard, Menu Items, Tables, Billing, Settings
- Dashboard home shows: restaurant name, trial status (days remaining or Active/Cancelled), and quick stats (e.g., number of menu items, tables, recent scans)
- **Acceptance criteria:** visiting `/dashboard` while logged out redirects to `/auth`; while logged in shows the owner's own restaurant data only

### 3.4 Menu Management (`/dashboard/menu`)

**Categories**

- Create, edit, delete categories
- Reorder categories (`sort_order`)

**Menu items**

- CRUD via modal form with fields: name, description, price (AUD), category (dropdown)
- Dietary tags: multi-select from GF, Vegan, Vegetarian, Dairy Free, Nut Free, Halal, Spicy
- Photo URL field with live preview
- GLB model URL field (Android AR) and USDZ model URL field (iPhone AR)
- Toggles: AR enabled, Is available
- Edge cases: deleting a category sets `category_id` to null on its menu items rather than deleting them; price must be a non-negative number; missing photo URL shows a placeholder
- **Acceptance criteria:** changes save to Supabase and are immediately reflected on the public `/m/` page (subject to `is_available` and `ar_enabled` rules)

### 3.5 Tables & QR Codes (`/dashboard/tables`)

- Add tables by label (e.g., Table 1, Table 2)
- Auto-generate a unique code per table
- Each table's QR code encodes the URL `/m/[slug]/[code]`
- Download QR code as PNG
- Delete table with a confirmation dialog
- **Acceptance criteria:** every table has a unique code; the generated QR, when scanned, opens the correct `/m/[slug]/[code]` page; deleting a table does not delete associated scan history (`table_id` set to null on scans)

### 3.6 Public Diner Menu Page (`/m/[slug]/[tableCode]`)

- **MUST NEVER require login under any circumstances**
- On page load: fetch restaurant and its available menu items by slug; log a scan record (`table_id`, `restaurant_id`, `user_agent`)
- Mobile-first UI, dark navy background (#0A0F1E), gold accents (#D4AF37), optimized for 4G load speed
- Each menu card shows: photo, name, description, price in AUD, dietary tags
- "View on My Table" gold button appears only when `ar_enabled = true` for that item
- Loading indicator shown while the 3D model loads
- Edge cases: invalid slug or table code shows a friendly not-found state, not an error page; items with `is_available = false` are not shown; items with `ar_enabled = true` but missing model URLs fall back gracefully (see AR requirements)
- **Acceptance criteria:** page is reachable and fully functional with zero authentication; scan is logged exactly once per page load

### 3.7 AR Behaviour (Critical)

- model-viewer CDN script is loaded only on the `/m/` route
- Device detection distinguishes iPhone Safari vs Android Chrome
- iPhone Safari: AR launches via `<a rel="ar" href="[usdz_url]">` (AR Quick Look)
- Android Chrome: AR launches via model-viewer with the GLB model and `ar-modes="scene-viewer webxr quick-look"`
- If `usdz_model_url` is empty on iPhone: fall back to the model-viewer browser 3D view (no AR Quick Look)
- **Acceptance criteria:** on a real iPhone in Safari, tapping "View on My Table" for the demo pizza opens AR Quick Look; on a real Android device in Chrome, it opens Scene Viewer / WebXR AR

### 3.8 Billing (`/dashboard/billing`)

- Display subscription status: Trial / Active / Cancelled
- Display trial countdown in days remaining (based on `trial_ends_at`)
- "Subscribe" button opens Stripe Checkout for $149 AUD/month
- "Manage billing" button opens Stripe Customer Portal
- Edge cases: after trial expiry with no active subscription, dashboard write actions (create/edit/delete) are locked; read-only dashboard access remains; public `/m/` pages remain live and fully functional regardless of subscription status
- **Security requirement:** Stripe secret key must never be exposed in frontend code
- **Acceptance criteria:** an expired trial with no subscription blocks creating/editing menu items, categories, and tables, but does not block diners from viewing `/m/` pages

### 3.9 Settings (`/dashboard/settings`)

- Edit restaurant profile: business name, suburb, phone, logo URL
- Change password
- **Acceptance criteria:** profile changes persist to the `restaurants` table and are reflected wherever business name/logo are shown

### 3.10 Seed Demo Data

- Demo restaurant: Lumen Bistro, slug = `demo`, suburb = Darwin, `subscription_status = trial`, `trial_ends_at` = 30 days from now
- Demo menu item: Artisan Pizza, $24.00 AUD, category Mains, `dietary_tags = [GF]`, `ar_enabled = true`, `is_available = true`, with photo, GLB, and USDZ URLs provided
- Demo tables: Table 1, Table 2, Table 3, each with a unique auto-generated code, QR resolving to `/m/demo/[table-code]`

## 4. Non-Functional Requirements

- **Security:** Row Level Security enforced on all tables; owners can only access their own restaurant's data; public read access limited to available menu items, categories, and restaurant info
- **Performance:** `/m/` public pages must be optimized for 4G mobile networks and mobile-first rendering
- **Reliability:** AR feature must work on the two target platforms (iPhone Safari, Android Chrome) without app installs
- **Currency:** all prices displayed and stored in AUD
- **Availability:** public `/m/` diner pages must remain accessible at all times, independent of the restaurant's billing/subscription status
- **Design system:** dark navy background (#0A0F1E), surface/cards (#111827), gold primary accent (#D4AF37, hover #F0C040), white primary text, gray secondary text (#9CA3AF), borders (#1F2937), success (#10B981), error (#EF4444)

## 5. Out of Scope

- Ordering, cart, or in-app payment for food
- Multi-user/staff roles per restaurant
- Native mobile apps
- Multi-currency or multi-language support

## 6. Acceptance Criteria — Final Test Checklist

- `npm run dev` runs successfully inside the `menuar/` folder
- `/m/demo` opens on a real phone browser and shows the Artisan Pizza card with photo and price
- Tapping "View on My Table" launches AR successfully
- Android Chrome: GLB model opens via Google Scene Viewer
- iPhone Safari: USDZ model opens via AR Quick Look
- `/dashboard` requires login when accessed while logged out
- `/m/` pages never require login, under any account or billing state
