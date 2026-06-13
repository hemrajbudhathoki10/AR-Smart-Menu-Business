# MenuAR — Product Goals, Features, Scope & Risks

`plan.md`

## 1. Product Goal

Build and launch a solo-developed SaaS MVP that lets restaurant owners manage an AR digital menu, and lets diners scan a table QR code to see 3D dishes in AR on their phone — with no app download and no login for diners.

## 2. Target Users

**Restaurant owner (paying customer)**

- Independent restaurants, cafes, small chains
- Non-technical, manages the business via a simple dashboard

**Diner (end user, free)**

- Restaurant patron with a smartphone (iPhone Safari or Android Chrome)
- Wants an instant, frictionless AR preview of a dish

## 3. Core Features (MVP)

- Restaurant owner authentication (signup/login) and restaurant profile
- Menu management: categories and menu items (CRUD)
- Per-item AR assets: photo, GLB model (Android), USDZ model (iPhone), dietary tags, availability
- Table management: create tables, auto-generate unique QR codes per table
- Public diner menu page (`/m/[slug]/[tableCode]`) — no login required, ever
- AR viewing: "View on My Table" — USDZ AR Quick Look on iPhone, model-viewer/Scene Viewer on Android
- Scan logging for basic usage analytics
- Stripe billing: $149 AUD/month, 14-day free trial, customer portal
- Restaurant settings: profile edit, password change
- Demo seed data (Lumen Bistro) for testing and sales demos

## 4. Non-Goals (Out of Scope for MVP)

- Ordering, cart, or payment-for-food functionality
- Multi-language menus
- Native mobile apps (web-only, mobile-browser AR)
- Multi-user / staff roles per restaurant (single owner account only)
- In-app 3D model creation or editing tools (models are sourced externally and linked via URL)
- Advanced analytics dashboards beyond basic scan counts

## 5. User Flows

### 5.1 Restaurant owner onboarding

- Owner visits landing page → clicks "Start Free Trial"
- Signs up with business name, owner name, email, password, suburb, phone
- Restaurant record created automatically → redirected to dashboard
- Trial starts (14 days), `subscription_status = trial`

### 5.2 Menu setup

- Owner creates categories (e.g., Mains, Drinks, Desserts)
- Owner adds menu items: name, description, price (AUD), category, dietary tags
- Owner adds photo URL, GLB model URL, USDZ model URL, toggles AR enabled and is available

### 5.3 Table & QR setup

- Owner adds tables (Table 1, Table 2, ...)
- System auto-generates a unique code per table
- Owner downloads QR code (PNG) and prints it for the physical table

### 5.4 Diner experience

- Diner scans QR code at their table → opens `/m/[slug]/[tableCode]` in browser, no login
- Scan is logged (`table_id`, `restaurant_id`, `user_agent`)
- Diner sees menu cards: photo, name, description, price, dietary tags
- For AR-enabled items, diner taps "View on My Table"
- iPhone Safari: USDZ opens via AR Quick Look. Android Chrome: GLB opens via model-viewer / Scene Viewer

### 5.5 Billing lifecycle

- Trial countdown shown in dashboard
- Owner can subscribe via Stripe Checkout ($149 AUD/month)
- After trial expiry without subscription, dashboard write actions lock — but public `/m/` menu pages stay live always
- Owner can manage subscription via Stripe Customer Portal

## 6. Assumptions

- Owners can source or obtain GLB/USDZ 3D food models (via third-party services or providers)
- Supabase (Auth, Postgres, Storage, RLS) is sufficient for MVP data and security needs
- A single demo dish (pizza) with public model URLs is acceptable for demos and testing
- Diners are comfortable scanning a QR code and using their browser's AR features

## 7. Risks

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Owners can't source 3D models easily | Low feature adoption (AR toggle stays off) | Provide guidance/links to model marketplaces; allow menu to work fully without AR |
| AR doesn't work reliably across devices | Core value prop fails for diners | Strict device detection; graceful fallback to browser 3D view if USDZ missing |
| $149 AUD/month too high for small venues | Low conversion from trial to paid | Validate pricing with early users; consider tiered pricing later |
| Public `/m/` pages require login by mistake | Breaks core diner flow entirely | RLS policies + explicit test in Step 11 checklist; treat as P0 bug |
| Solo build scope creep across 4 chunks | Delayed launch, messy architecture | Strict chunk boundaries; handoff notes between chunks; no extra features mid-chunk |

## 8. Success Metrics

- **Activation:** % of signups that add at least 1 menu item and 1 table with QR code
- **AR engagement:** % of `/m/` page views where "View on My Table" is tapped
- **AR completion:** % of AR taps that successfully launch (iPhone Quick Look / Android Scene Viewer)
- **Trial-to-paid conversion rate**
- **Monthly recurring revenue (MRR) and churn rate**
- **Average scans per table per week** (usage/adoption signal)
