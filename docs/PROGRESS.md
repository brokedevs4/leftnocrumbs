# Build Progress Tracker: Left No Crumbs

> **Instructions for AI / Developers:**
> 1. Work through phases in order from top to bottom.
> 2. Complete one task (or small cohesive group) at a time, verify it works, then change `[ ]` to `[x]`.
> 3. Update the **Current Phase** and **Last Updated** fields below after each completed step.
> 4. Reference specs: [PRD.md](file:///D:/leftnocrumbs/docs/PRD.md) · [TRD.md](file:///D:/leftnocrumbs/docs/TRD.md) · [BACKEND_BLUEPRINT.md](file:///D:/leftnocrumbs/docs/BACKEND_BLUEPRINT.md) · [DATABASE_SCHEMA.md](file:///D:/leftnocrumbs/docs/DATABASE_SCHEMA.md) · [left_no_crumbs_design_system.md](file:///D:/leftnocrumbs/frontendpanels/left_no_crumbs_design_system.md)

**Current Phase:** Phase 7 — Integration Verification (REST + auto-expiry complete; Socket.io and uploads deferred)  
**Overall Progress:** 44 / 48 tasks complete  
**Last Updated:** 2026-12-22

---

## Phase 0: Planning & Documentation
- [x] Analyze [LEFTNOCRUMBS.PROPOSAL.docx](file:///D:/leftnocrumbs/docs/LEFTNOCRUMBS.PROPOSAL.docx) and audit [frontendpanels/](file:///D:/leftnocrumbs/frontendpanels)
- [x] Create [PRD.md](file:///D:/leftnocrumbs/docs/PRD.md)
- [x] Create [TRD.md](file:///D:/leftnocrumbs/docs/TRD.md)
- [x] Create [BACKEND_BLUEPRINT.md](file:///D:/leftnocrumbs/docs/BACKEND_BLUEPRINT.md)
- [x] Create [DATABASE_SCHEMA.md](file:///D:/leftnocrumbs/docs/DATABASE_SCHEMA.md)

---

## Phase 1: Backend Foundation (`server/`)
- [x] Initialize `server/package.json` with lean dependencies (`express`, `mongoose`, `dotenv`, `cors`, `bcryptjs`, `jsonwebtoken`, `nodemon`) and create `.env` + `.env.example`
- [x] Create `server/config/db.js` and verify MongoDB connection to `leftnocrumbs`
- [x] Create Mongoose models in `server/models/`: `User.js`, `FoodListing.js`, `Order.js`, `Notification.js` (per [DATABASE_SCHEMA.md](file:///D:/leftnocrumbs/docs/DATABASE_SCHEMA.md))
- [x] Create `server/middleware/auth.js` (`protect`, `requireRole`) and `errorHandler.js`
- [ ] Add Multer upload middleware and `server/uploads/` (deferred by lean-backend scope)
- [x] Create `server/server.js` with Express boot, CORS, error handling, and `GET /api/health`
- [ ] Serve static `/uploads` (deferred with file uploads)

---

## Phase 2: Backend Modules & Real-Time (`server/`)
- [x] **Module A (Auth & Discovery):** Implement customer/business registration, login, `/me`, forgot-password, and deal discovery endpoints in `routes/api.js`
- [x] **Module A (Deals & Customer):** Implement `/api/deals` (area/category/search filters), customer profile, and favourites endpoints
- [x] **Module B (Listings & Dashboard):** Implement business listing CRUD and `/api/business/dashboard`
- [x] **Module C (Orders, Payments & Ratings):** Implement atomic stock reservation, order status transitions, rejection/cancellation stock restoration, simulated payment methods, and order ratings
- [x] **Module C (Notifications):** Implement notification listing and mark-read endpoints
- [ ] **Deferred:** Add Socket.io events and the 60-second listing expiry job (excluded from the requested lean backend)
- [x] **Backend REST Smoke Test:** Verify account registration/login, listing creation, concurrent checkout (`201` vs `409`), order status progression, delivery, ratings, and route responses
- [ ] **Deferred:** Verify Socket.io events after the Socket.io backend is added

---

## Phase 3: Frontend Foundation (`client/`)
- [x] Initialize `client/` with React + Vite, install `react-router-dom`, `tailwindcss`, `lucide-react`, `socket.io-client`, `leaflet`, and configure API proxy / `.env`
- [x] Configure Tailwind theme tokens & fonts (`Manrope`, `DM Sans`, `#C2410C`, `#F97316`, `#FFF7ED`, `#262626`) from [left_no_crumbs_design_system.md](file:///D:/leftnocrumbs/frontendpanels/left_no_crumbs_design_system.md)
- [x] Add PWA files: `client/public/manifest.json`, app icons, and `client/public/sw.js` (service worker registration)
- [x] Create `client/src/api/` fetch/axios client and `client/src/context/` (`AuthContext.jsx`, `CartContext.jsx`, `SocketContext.jsx`)
- [x] Build shared layout & UI components in `client/src/components/`: `Navbar.jsx`, `MobileMenuDrawer.jsx`, `BusinessSidebar.jsx`, `Footer.jsx`, `DealCard.jsx`, `OrderTimeline.jsx`, `StatusBadge.jsx`, `ProtectedRoute.jsx`

---

## Phase 4: Convert Public & Auth Panels (5 Panels → React)
- [x] Convert `left_no_crumbs_landing_page` → `LandingPage.jsx` (`/`) with live featured deals & location search
- [x] Convert `left_no_crumbs_customer_login` → `CustomerLogin.jsx` (`/login`) wired to `POST /api/auth/login`
- [x] Convert `left_no_crumbs_customer_sign_up` → `CustomerSignUp.jsx` (`/signup`) wired to `POST /api/auth/customer/register`
- [x] Convert `left_no_crumbs_business_login` → `BusinessLogin.jsx` (`/business/login`) wired to `POST /api/auth/login`
- [x] Convert `left_no_crumbs_business_registration` → `BusinessRegister.jsx` (`/business/register`) wired to `POST /api/auth/business/register`

---

## Phase 5: Convert Business Portal Panels (5 Panels → React)
- [x] Convert `left_no_crumbs_business_dashboard` → `BusinessDashboard.jsx` (`/business/dashboard`) wired to `GET /api/business/dashboard`
- [x] Convert `left_no_crumbs_add_leftover_food` → `AddLeftoverFood.jsx` (`/business/listings/new`) with live preview & `POST /api/listings`
- [x] Convert `left_no_crumbs_my_food_listings` → `MyFoodListings.jsx` (`/business/listings`) with edit, pause/resume, delete
- [x] Convert `left_no_crumbs_orders` → `BusinessOrders.jsx` (`/business/orders`) with Accept/Reject; live Socket.io events are deferred
- [x] Convert `left_no_crumbs_order_details` → `BusinessOrderDetails.jsx` (`/business/orders/:id`) with status progression controls

---

## Phase 6: Convert Customer App Panels (9 Panels → React)
- [x] Convert `left_no_crumbs_explore_deals` → `ExploreDeals.jsx` (`/explore`) with Browser Geolocation + manual area fallback, Leaflet map/list toggle, and category filters; live Socket.io sync is deferred
- [x] Convert `left_no_crumbs_food_details` → `FoodDetails.jsx` (`/deals/:id`) with live stock, shop rating, and Add to Cart
- [x] Convert `left_no_crumbs_shopping_cart` → `ShoppingCart.jsx` (`/cart`) grouped by business with live stock validation
- [x] Convert `left_no_crumbs_checkout` → `Checkout.jsx` (`/checkout`) with Pickup / optional Shop Delivery toggle, address selection, and simulated JazzCash / Easypaisa / Cash
- [x] Convert `left_no_crumbs_my_orders` → `MyOrders.jsx` (`/orders`) with active/past filters; live Socket.io updates are deferred
- [x] Convert `left_no_crumbs_customer_order_details` → `CustomerOrderDetails.jsx` (`/orders/:id`) with live timeline, cancel action, and new `RatingModal.jsx` (1–5 stars + review on `Completed`/`Delivered`)
- [x] Convert `left_no_crumbs_my_favourites` → `MyFavourites.jsx` (`/favourites`) wired to `/api/customer/favourites`
- [x] Convert `left_no_crumbs_customer_profile` → `CustomerProfile.jsx` (`/profile`) with saved addresses & notification preferences
- [x] Convert `left_no_crumbs_notifications` → `Notifications.jsx` (`/notifications`) wired to `/api/notifications`; live Socket.io events are deferred

---

## Phase 7: End-to-End Integration & Verification
- [x] Verify concurrent checkout oversell prevention (quantity 1 race → one `201`, one `409`; live UI sync is deferred with Socket.io)
- [x] Verify listing auto-expiry deletes expired deals from MongoDB, removes them from `ExploreDeals` / `FoodDetails` / cart / business views, and blocks checkout (`409`)
- [x] Verify both **Pickup** and **Shop Delivery** order lifecycles from `Pending` → `Completed`/`Delivered` + rating submission
- [x] Verify responsive layout (1440px desktop, tablet, mobile) and PWA installability (`manifest.json` + service worker)
