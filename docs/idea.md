# MenuAR — Raw Concept, Problem & Audience

`idea.md`

## 1. Raw Concept

MenuAR is a SaaS web application that lets restaurant owners turn their menu into an Augmented Reality experience. Diners scan a QR code at their table, and without downloading any app, they see their food rendered as a life-size 3D model on their physical table through their phone camera.

## 2. The Problem

Restaurant menus are flat and static. Diners often cannot tell what a dish actually looks like, how large the portion is, or how it is presented before ordering. This leads to:

- Ordering anxiety and "menu regret" (the dish doesn't match expectations)
- Lower average order value, because visually exciting or premium dishes don't stand out
- Restaurants relying on expensive food photography that still doesn't convey scale or 3D presentation
- No simple way for small/independent restaurants to create a modern, tech-forward dining experience

## 3. Why Existing Solutions Are Not Enough

- **Printed menus and PDF menus:** text and 2D photos only, no sense of scale or realism
- **QR-code PDF menus:** just a digital copy of the same flat menu, no real differentiation
- **Dedicated AR apps:** require a download, which most diners will never do for a single restaurant visit
- **Generic 3D/AR tools:** not built for restaurants, require technical setup beyond a typical small-business owner's skillset

## 4. Target User

**Primary user (buyer): Restaurant owner / manager**

- Owns or manages an independent restaurant, cafe, or small chain
- Wants to stand out from competitors and create a memorable dining experience
- Limited time and limited technical skill — needs a simple dashboard, not a developer tool
- Price-sensitive but willing to pay for something that clearly improves the dining experience and sales

**Secondary user (end user): Diner**

- Sits down at a table, scans a QR code with their phone camera
- Expects an instant, no-friction experience — no app download, no login, no signup
- Wants to quickly understand what a dish looks like before ordering

## 5. Core Value Proposition

**"Your Dishes, Life-Size On The Table."** MenuAR gives restaurant owners a simple dashboard to upload their menu and 3D food models, and gives diners an instant, app-free AR experience: scan a QR code, tap a dish, and see it appear life-size on their table through their phone camera.

## 6. Initial Scope (from existing build plan)

- Restaurant owner dashboard: manage menu items, categories, tables, and QR codes
- Public, login-free diner menu page per table, with AR "View on My Table" for enabled dishes
- AR support for both Android (Chrome / Scene Viewer, GLB) and iPhone (Safari / AR Quick Look, USDZ)
- Subscription billing via Stripe: $149 AUD/month with a 14-day free trial
- No ordering or cart system in this version — menu and AR viewing only

## 7. Early Assumptions to Validate

- Restaurant owners are willing to source or commission 3D models (GLB/USDZ) for their dishes
- $149 AUD/month is an acceptable price point for independent restaurants
- Diners will actually use the "View on My Table" AR feature when prompted
- A QR-code-per-table flow fits naturally into existing restaurant table setups
