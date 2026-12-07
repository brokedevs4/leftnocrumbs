# Product Requirements Document (PRD): Left No Crumbs

**Version:** 1.0  
**Status:** Approved for TRD & Implementation  
**Course:** Advanced Web Development  
**Presented To:** Mr. Muhammad Shabaz  
**Team:** `24011519-027`, `24011519-180`, `24011519-063`  
**Design System Reference:** [left_no_crumbs_design_system.md](file:///D:/leftnocrumbs/frontendpanels/left_no_crumbs_design_system.md)  
**Original Proposal:** [LEFTNOCRUMBS.PROPOSAL.docx](file:///D:/leftnocrumbs/docs/LEFTNOCRUMBS.PROPOSAL.docx)  

> **Scope Note:** This PRD defines product requirements, user flows, functional/non-functional specifications, and UI panel mappings. Concrete technology stack choices, database schemas, and API/WebSocket contracts are intentionally deferred to the Technical Requirements Document (TRD).

---

## 1. Product Overview

**Left No Crumbs** is a hyperlocal, two-sided food-rescue marketplace delivered as an installable **Progressive Web App (PWA)** for Pakistan. Inspired by *Too Good To Go*, it connects local bakeries, sweet shops, and restaurants with nearby customers during the final two hours of business, allowing shops to sell unsold surplus food at **50%–70% off** instead of throwing it away.

### 1.1 Problem Statement
1. **Merchant Financial Loss:** Bakeries, sweet shops, and restaurants lose money daily on unsold stock whose ingredients, labor, and utilities are already paid for.
2. **Food Waste:** According to the *UNEP Food Waste Index Report 2024*, households in Pakistan waste ~130 kg of food per person annually, while food service accounts for ~28% of global food waste.
3. **Lack of a Flash-Discount Channel:** Existing delivery platforms focus on full-price menus and lack a 30-second workflow for shops to broadcast urgent end-of-day surplus deals.
4. **Food Inflation:** Students and families face rising food prices and want affordable, quality food nearby.

### 1.2 Product Objectives
- Reduce daily food waste for partner bakeries, sweet shops, and restaurants.
- Enable shops to recover sunk costs on unsold end-of-day inventory.
- Provide students and families with affordable, quality surplus food within walking or short-travel distance.
- Deliver a working two-sided PWA prototype covering both Customer and Business workflows with real-time inventory synchronization.

---

## 2. User Roles & Personas

For the MVP, the system supports **two roles only** (no Admin dashboard in MVP; newly registered businesses are **auto-approved** upon completing registration):

1. **Customer (Food Saver)**
   - **Who:** University students, young professionals, and families looking for discounted evening meals, pastries, and sweets.
   - **Core Goals:** Discover nearby deals on a map or list, see accurate live stock, check out quickly (Pickup or Shop Delivery), track order progress in real time, and rate completed orders.
2. **Business Partner (Merchant)**
   - **Who:** Owners/staff of local bakeries, sweet shops, and restaurants.
   - **Core Goals:** Register and configure shop details, list leftover food in under 30 seconds with live preview, manage active listings, accept/prepare/complete incoming orders, and monitor daily rescue performance.

---

## 3. UI Panel Inventory

All 19 UI panels are prototyped in [frontendpanels/](file:///D:/leftnocrumbs/frontendpanels):

| Area | Panel Directory | Primary Purpose |
| :--- | :--- | :--- |
| **Public & Auth** | `left_no_crumbs_landing_page` | Hero, location search, how it works, featured deals, impact stats |
| | `left_no_crumbs_customer_login` | Customer sign-in, forgot password / OTP recovery |
| | `left_no_crumbs_customer_sign_up` | Customer account creation |
| | `left_no_crumbs_business_login` | Business partner sign-in, password reset |
| | `left_no_crumbs_business_registration` | Business onboarding (auto-approved for MVP) |
| **Customer** | `left_no_crumbs_explore_deals` | Geolocation/area search, categories, map/list deal discovery |
| | `left_no_crumbs_food_details` | Item details, discount, live stock, pickup window, shop info, related deals |
| | `left_no_crumbs_shopping_cart` | Multi-item cart grouped by business, pickup/quantity summary |
| | `left_no_crumbs_checkout` | Contact info, per-shop fulfilment (Pickup / Shop Delivery), payment, confirmation |
| | `left_no_crumbs_my_orders` | Active and past customer orders list with status filters |
| | `left_no_crumbs_customer_order_details` | Live order progress tracker, items, price breakdown, shop & fulfilment info |
| | `left_no_crumbs_my_favourites` | Saved favourite shops and live deals from those shops |
| | `left_no_crumbs_customer_profile` | Personal info, saved delivery addresses, account preferences |
| | `left_no_crumbs_notifications` | Real-time order/deal notifications and notification preferences |
| **Business** | `left_no_crumbs_business_dashboard` | Today's KPIs, quick actions, recent orders, active listings |
| | `left_no_crumbs_add_leftover_food` | <30s listing form with live customer card preview |
| | `left_no_crumbs_my_food_listings` | Manage listings (edit, pause/resume, delete) |
| | `left_no_crumbs_orders` | Incoming & active order queue (Accept / Reject / Update status) |
| | `left_no_crumbs_order_details` | Detailed order view, activity log, status progression controls |

---

## 4. Functional Requirements

### 4.1 Authentication & Onboarding
- **FR-01 (Customer Auth):** Customers must be able to register, log in, log out, and reset their password (via email/OTP flow as shown in `customer_login`).
- **FR-02 (Business Auth & Auto-Approval):** Businesses must be able to register with shop name, category (bakery, sweet shop, restaurant, etc.), address/location, and contact details. Upon registration, the business account is **auto-approved** and can immediately access `business_dashboard` and publish listings.
- **FR-03 (Role Isolation):** Customer routes and Business routes must be protected by role-based access control so customers cannot access merchant management endpoints and vice versa.

### 4.2 Geolocation, Discovery & Favourites
- **FR-04 (Location Resolution):** On `landing_page` and `explore_deals`, the app must request **Browser Geolocation** to sort and filter deals by distance (`km`). If permission is denied or unavailable, the UI must display a clear inline prompt allowing manual area/city entry (e.g., Gulberg III, Johar Town).
- **FR-05 (Map & List Exploration):** Customers can browse active deals in list/grid and map views, filter by food category, and search by item or shop name.
- **FR-06 (Favourites):** Authenticated customers can save/unsave shops to `my_favourites` and view active deals from saved shops.

### 4.3 Merchant Listing & Inventory Management
- **FR-07 (Fast Listing Creation):** Businesses can create a listing in `add_leftover_food` with:
  - Food title, category, description, and image
  - Original price (`Rs.`) and discounted price (`Rs.`), targeting a **50%–70% discount**
  - Available quantity (integer ≥ 1)
  - Pickup deadline / closing window (e.g., `Pickup by 10:30 PM`)
  - Optional fulfilment capability (Pickup only, or Pickup + Shop Delivery)
  - A **Live Customer Preview** card updating in real time as fields are edited.
- **FR-08 (Listing Lifecycle Controls):** Businesses can view, edit, pause/resume, or delete listings from `my_food_listings`.
- **FR-09 (Automatic Expiration):** Listings must **automatically expire** and become unavailable for purchase once the pickup deadline passes.

### 4.4 Real-Time Inventory & Oversell Prevention
- **FR-10 (Live Stock Broadcast):** Inventory changes (order placed, order rejected/cancelled, merchant quantity edit) must be pushed in real time via **WebSockets** to connected clients viewing `explore_deals`, `food_details`, and `shopping_cart`.
- **FR-11 (Atomic Checkout Lock):** Stock is **not** held on "Add to Cart." Instead, stock is decremented **atomically on Order Placement**, with a real-time server-side availability check at checkout so concurrent buyers cannot oversell the last remaining units.
- **FR-12 (Stock Restoration):** If a business rejects a `Pending` order or a customer cancels before preparation, the reserved quantity must be restored immediately to the listing (provided the pickup deadline has not passed) and broadcast via WebSockets.

### 4.5 Cart & Hybrid Checkout
- **FR-13 (Grouped Cart):** `shopping_cart` groups items by business, validates item quantities against live stock, and displays per-shop pickup deadlines and subtotals in `Rs.`.
- **FR-14 (Hybrid Fulfilment Model):**
  - **Pickup (Default):** Available for all shops. Customers collect their order before the shop's pickup deadline.
  - **Shop Delivery (Optional):** Shops that opt in (e.g., *Sweet Cravings* in `checkout`) allow customers to choose **Shop Delivery**, fulfilled by the **shop's own rider**. Selecting Shop Delivery requires a valid delivery address from `customer_profile` or inline entry.
- **FR-15 (Simulated Payments for MVP):** Checkout supports **JazzCash**, **Easypaisa**, and **Cash** (Cash on Pickup / Cash on Delivery). For the MVP prototype, JazzCash and Easypaisa flows are **simulated** (instant mock payment confirmation without live merchant gateway credentials).

### 4.6 Order Lifecycle & Real-Time Tracking
- **FR-16 (Order State Machine):** Orders follow this status progression (matching `orders`, `order_details`, and `customer_order_details`):
  - `Pending` → `Accepted` → `Preparing` → `Ready` (Pickup) *or* `Out for Delivery` (Shop Delivery) → `Completed` / `Delivered`
  - **Terminal Exception States:** `Rejected` (by business) or `Cancelled` (by customer, allowed prior to `Preparing`).
- **FR-17 (Live Order Updates):** Status transitions triggered by the business in `orders` / `order_details` must push immediately via WebSockets to the customer's `my_orders` and `customer_order_details` views.

### 4.7 Ratings & Reviews
- **FR-18 (Post-Completion Rating):** Once an order reaches `Completed` or `Delivered`, the customer can submit a **1–5 star rating** and an optional short text review (one review per order).
- **FR-19 (Rating Display & UI Gap):** Aggregate shop ratings and recent reviews must be displayed on `food_details` and shop cards.
  > **Implementation Note:** The current `left_no_crumbs_customer_order_details` prototype does not yet include an interactive rating modal; this must be added during implementation.

### 4.8 Notifications
- **FR-20 (In-App & Web Push Notifications):**
  - Customers receive real-time in-app notifications (via WebSockets) for order status changes (`Accepted`, `Ready`, `Out for Delivery`, `Rejected`) and optional nearby deal alerts from favourite shops.
  - Businesses receive real-time in-app notifications for new incoming orders (`Pending`) and customer cancellations.
  - Optional browser **Web Push** notifications are sent when the user grants permission, configurable in `notifications`.

---

## 5. Non-Functional Requirements

### 5.1 PWA & Design System Compliance
- **Installable PWA:** Must include a valid Web App Manifest and Service Worker so users can install Left No Crumbs on desktop and mobile home screens with an app-shell fallback.
- **Desktop-First Responsive UI:** Follow [left_no_crumbs_design_system.md](file:///D:/leftnocrumbs/frontendpanels/left_no_crumbs_design_system.md) — 1440px desktop primary canvas (`max-w-[1280px]`), adapting cleanly to tablet (`768px–1023px`) and mobile (`<768px`) without native bottom-tab bars.
- **Visual & Accessibility Standards:**
  - Palette: Primary `#C2410C` (AA contrast), Bright `#F97316`, Warm Cream `#FFF7ED`, Charcoal `#262626`.
  - Typography: `Manrope` for headings/prices (`tabular-nums`), `DM Sans` for body/UI.
  - Accessibility: Semantic state indicators (icon + text + color), keyboard navigation, and `prefers-reduced-motion` support.

### 5.2 Performance, Reliability & Security
- **Real-Time Latency:** WebSocket inventory and order status updates should propagate to active clients within `< 1 second` under normal network conditions.
- **Concurrency Safety:** Checkout stock validation and decrement must be transactional/atomic to prevent race-condition overselling.
- **Data Integrity & Validation:** All prices in PKR (`Rs.`), quantities, and pickup deadlines must be validated server-side as well as client-side.

---

## 6. Out of Scope (MVP)

The following items are explicitly excluded from the MVP and deferred to future iterations (or specified in the TRD):
- Concrete technology stack, database schema, and API endpoint definitions (deferred to **TRD**).
- Admin moderation dashboard or manual business KYC approval workflow.
- Production JazzCash / Easypaisa payment gateway integration (simulated in MVP).
- Platform-managed delivery rider fleet or third-party courier dispatch.
