# Technical Requirements Document (TRD): Left No Crumbs

**Version:** 1.0  
**Status:** Ready for Implementation  
**PRD Reference:** [PRD.md](file:///D:/leftnocrumbs/docs/PRD.md)  
**Design System Reference:** [left_no_crumbs_design_system.md](file:///D:/leftnocrumbs/frontendpanels/left_no_crumbs_design_system.md)  
**UI Prototypes:** [frontendpanels/](file:///D:/leftnocrumbs/frontendpanels)  

---

## 1. Tech Stack Summary

| Layer | Technology | Usage |
| :--- | :--- | :--- |
| **Frontend** | **React** (Vite) | Functional components, `useState`, `useEffect`, Context API, **React Router** (`react-router-dom`) |
| **Styling** | **Tailwind CSS** + **Lucide React** | Tokens from `left_no_crumbs_design_system.md` (`#C2410C`, `#F97316`, `#FFF7ED`, `Manrope`, `DM Sans`) |
| **PWA & Maps** | Web App Manifest + Service Worker + **Leaflet** (OpenStreetMap) | Installable PWA, browser Geolocation + manual area fallback, interactive deal map |
| **Backend** | **Node.js + Express** | Express server, REST API routes, JWT auth middleware, Mongoose ODM |
| **Real-Time** | **Socket.io** | Live inventory sync, oversell prevention broadcasts, live order status & notifications |
| **Database** | **MongoDB** (via **Mongoose**) | Document models, `2dsphere` geospatial index, atomic stock updates |

---

## 2. Repository Structure

All 19 static HTML panels in `frontendpanels/` will be converted into a clean `client/` + `server/` full-stack workspace:

```text
d:\leftnocrumbs\
├── docs\
│   ├── LEFTNOCRUMBS.PROPOSAL.docx
│   ├── PRD.md
│   └── TRD.md
├── frontendpanels\                  # Reference HTML/Tailwind prototypes (19 panels)
├── client\                          # React + Vite PWA
│   ├── public\
│   │   ├── manifest.json            # PWA manifest
│   │   ├── sw.js                    # Service Worker (app shell caching & push)
│   │   └── icons\
│   └── src\
│       ├── api\                     # Axios/fetch helpers for Express endpoints
│       ├── components\              # Shared UI (Navbar, Footer, DealCard, OrderTimeline, RatingModal, etc.)
│       ├── context\                 # AuthContext, CartContext, SocketContext (React Context + useState/useEffect)
│       ├── pages\
│       │   ├── public\              # LandingPage, CustomerLogin, CustomerSignUp, BusinessLogin, BusinessRegister
│       │   ├── customer\            # ExploreDeals, FoodDetails, ShoppingCart, Checkout, MyOrders, CustomerOrderDetails, MyFavourites, CustomerProfile, Notifications
│       │   └── business\            # BusinessDashboard, AddLeftoverFood, MyFoodListings, BusinessOrders, BusinessOrderDetails
│       ├── App.jsx                  # React Router routes + ProtectedRoute guards
│       └── main.jsx
└── server\                          # Express + MongoDB + Socket.io backend
    ├── config\
    │   └── db.js                    # mongoose.connect(process.env.MONGO_URI)
    ├── middleware\
    │   ├── auth.js                  # JWT verification & role guard (customer | business)
    │   └── errorHandler.js
    ├── models\
    │   ├── User.js
    │   ├── FoodListing.js
    │   ├── Order.js
    │   └── Notification.js
    ├── routes\
    │   ├── authRoutes.js
    │   ├── dealRoutes.js
    │   ├── listingRoutes.js
    │   ├── orderRoutes.js
    │   ├── customerRoutes.js
    │   ├── businessRoutes.js
    │   └── notificationRoutes.js
    ├── jobs\
    │   └── expireListings.js        # Periodic check to mark past-deadline listings as expired
    ├── socket.js                    # Socket.io room management & event emitters
    └── server.js                    # Express app + HTTP server + Socket.io + DB connection
```

---

## 3. Frontend Architecture & Panel Conversion Map

### 3.1 Core React Patterns
- **State & Lifecycle:** Components use `useState` for local UI state (forms, modals, filters, loading/error states) and `useEffect` for fetching data from Express routes, subscribing to Socket.io events, and requesting browser geolocation.
- **Global State (Lightweight Contexts):**
  - `AuthContext`: Stores logged-in `user` (`customer` or `business`) and JWT token in `localStorage`, hydrates on mount via `useEffect`.
  - `CartContext`: Manages cart items grouped by `businessId`, syncs with live stock updates.
  - `SocketContext`: Connects to Socket.io server on mount and exposes event subscription helpers.
- **Routing (`react-router-dom`):**
  - Public routes accessible to all.
  - `<ProtectedRoute role="customer" />` wraps customer-only pages.
  - `<ProtectedRoute role="business" />` wraps business-only pages.

### 3.2 Complete 19-Panel Conversion Map

Every HTML file in `frontendpanels/` maps 1-to-1 to a React page component and route:

| # | Source Panel (`frontendpanels/`) | React Page Component | Route | Auth / Role |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `left_no_crumbs_landing_page` | `LandingPage.jsx` | `/` | Public |
| 2 | `left_no_crumbs_customer_login` | `CustomerLogin.jsx` | `/login` | Public |
| 3 | `left_no_crumbs_customer_sign_up` | `CustomerSignUp.jsx` | `/signup` | Public |
| 4 | `left_no_crumbs_business_login` | `BusinessLogin.jsx` | `/business/login` | Public |
| 5 | `left_no_crumbs_business_registration` | `BusinessRegister.jsx` | `/business/register` | Public |
| 6 | `left_no_crumbs_explore_deals` | `ExploreDeals.jsx` | `/explore` | Public / Customer |
| 7 | `left_no_crumbs_food_details` | `FoodDetails.jsx` | `/deals/:id` | Public / Customer |
| 8 | `left_no_crumbs_shopping_cart` | `ShoppingCart.jsx` | `/cart` | Customer |
| 9 | `left_no_crumbs_checkout` | `Checkout.jsx` | `/checkout` | Customer |
| 10 | `left_no_crumbs_my_orders` | `MyOrders.jsx` | `/orders` | Customer |
| 11 | `left_no_crumbs_customer_order_details` | `CustomerOrderDetails.jsx` | `/orders/:id` | Customer |
| 12 | `left_no_crumbs_my_favourites` | `MyFavourites.jsx` | `/favourites` | Customer |
| 13 | `left_no_crumbs_customer_profile` | `CustomerProfile.jsx` | `/profile` | Customer |
| 14 | `left_no_crumbs_notifications` | `Notifications.jsx` | `/notifications` | Customer / Business |
| 15 | `left_no_crumbs_business_dashboard` | `BusinessDashboard.jsx` | `/business/dashboard` | Business |
| 16 | `left_no_crumbs_add_leftover_food` | `AddLeftoverFood.jsx` | `/business/listings/new` | Business |
| 17 | `left_no_crumbs_my_food_listings` | `MyFoodListings.jsx` | `/business/listings` | Business |
| 18 | `left_no_crumbs_orders` | `BusinessOrders.jsx` | `/business/orders` | Business |
| 19 | `left_no_crumbs_order_details` | `BusinessOrderDetails.jsx` | `/business/orders/:id` | Business |

### 3.3 Reusable Components Extracted During Conversion
Instead of duplicating HTML across 19 pages, extract shared components:
- `Navbar.jsx` & `MobileMenuDrawer.jsx` (Customer/Public sticky 76px header)
- `BusinessSidebar.jsx` (Business portal navigation)
- `Footer.jsx` (Charcoal `#262626` footer)
- `DealCard.jsx` (Used in `LandingPage`, `ExploreDeals`, `MyFavourites`, and live preview in `AddLeftoverFood`)
- `OrderTimeline.jsx` (Shared progress stepper for `CustomerOrderDetails` & `BusinessOrderDetails`)
- `StatusBadge.jsx` (Semantic status pills)
- `RatingModal.jsx` (New component added to `CustomerOrderDetails` for post-completion 1–5 star reviews, addressing the PRD gap)

---

## 4. Database Design (MongoDB + Mongoose)

### 4.1 Database Connection (`server/config/db.js`)
- Connects to MongoDB via `mongoose.connect(process.env.MONGO_URI)`.
- Database name: `leftnocrumbs`.

### 4.2 Mongoose Models

#### 1. `User` (`server/models/User.js`)
Unified account model supporting `customer` and `business` roles.

```js
const userSchema = new mongoose.Schema({
  role: { type: String, enum: ['customer', 'business'], required: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true },
  passwordHash: { type: String, required: true },

  // Customer-specific fields
  savedAddresses: [{
    label: String,        // e.g., "Home", "Hostel"
    addressLine: String,
    area: String,
    city: { type: String, default: 'Lahore' },
    isDefault: { type: Boolean, default: false }
  }],
  favourites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // Business IDs
  notificationPrefs: {
    orderUpdates: { type: Boolean, default: true },
    favouriteDeals: { type: Boolean, default: true },
    webPushEnabled: { type: Boolean, default: false }
  },

  // Business-specific fields (populated when role === 'business')
  businessProfile: {
    shopName: String,
    category: { type: String, enum: ['Bakery', 'Sweet Shop', 'Restaurant', 'Cafe', 'Other'] },
    description: String,
    addressLine: String,
    area: String,
    city: { type: String, default: 'Lahore' },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [74.3587, 31.5204] } // [lng, lat]
    },
    closingTime: String,            // e.g., "22:30"
    supportsDelivery: { type: Boolean, default: false },
    deliveryFee: { type: Number, default: 0 },
    isApproved: { type: Boolean, default: true }, // Auto-approved for MVP
    avgRating: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 }
  }
}, { timestamps: true });

userSchema.index({ 'businessProfile.location': '2dsphere' });
```

#### 2. `FoodListing` (`server/models/FoodListing.js`)
```js
const foodListingSchema = new mongoose.Schema({
  businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  category: { type: String, enum: ['Bakery & Pastries', 'Sweets & Mithai', 'Meals & Savoury', 'Beverages', 'Surprise Bag'], required: true },
  imageUrl: { type: String, default: '' },
  originalPrice: { type: Number, required: true, min: 1 },
  discountedPrice: { type: Number, required: true, min: 1 },
  discountPercent: { type: Number, required: true },
  initialQuantity: { type: Number, required: true, min: 1 },
  quantity: { type: Number, required: true, min: 0 },
  pickupDeadline: { type: Date, required: true, index: true },
  status: { type: String, enum: ['active', 'paused', 'expired', 'sold_out'], default: 'active', index: true }
}, { timestamps: true });
```

#### 3. `Order` (`server/models/Order.js`)
```js
const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true }, // e.g., "LNC1024"
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  items: [{
    listingId: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodListing', required: true },
    title: String,
    unitPrice: Number,
    quantity: { type: Number, required: true, min: 1 }
  }],
  fulfilmentType: { type: String, enum: ['pickup', 'delivery'], required: true },
  deliveryAddress: {
    addressLine: String,
    area: String,
    city: String,
    notes: String
  },
  paymentMethod: { type: String, enum: ['jazzcash', 'easypaisa', 'cash'], required: true },
  paymentStatus: { type: String, enum: ['paid_simulated', 'pending_cash'], required: true },
  subtotal: { type: Number, required: true },
  deliveryFee: { type: Number, default: 0 },
  totalAmount: { type: Number, required: true },
  status: {
    type: String,
    enum: ['Pending', 'Accepted', 'Preparing', 'Ready', 'Out for Delivery', 'Completed', 'Delivered', 'Rejected', 'Cancelled'],
    default: 'Pending',
    index: true
  },
  rejectionReason: String,
  statusHistory: [{
    status: String,
    timestamp: { type: Date, default: Date.now }
  }],
  rating: {
    score: { type: Number, min: 1, max: 5 },
    comment: String,
    createdAt: Date
  }
}, { timestamps: true });
```

#### 4. `Notification` (`server/models/Notification.js`)
```js
const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['order_update', 'new_order', 'deal_alert', 'system'], required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  isRead: { type: Boolean, default: false }
}, { timestamps: true });
```

---

## 5. Backend Architecture (Express Server & Routes)

### 5.1 Server Boot (`server/server.js`)
1. Load `.env` (`PORT`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`).
2. Connect to MongoDB (`connectDB()`).
3. Initialize Express with `cors`, `express.json()`.
4. Mount REST route modules under `/api/*`.
5. Attach `Socket.io` to the HTTP server.
6. Start background interval (`expireListings.js`, runs every 60 seconds) to mark listings where `pickupDeadline <= new Date()` and `status === 'active'` as `'expired'` and emit `listing:expired`.

### 5.2 REST API Endpoints

#### Auth Routes (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/customer/register` | Public | Register customer, return JWT + user |
| `POST` | `/api/auth/business/register` | Public | Register business (auto-approved), return JWT + user |
| `POST` | `/api/auth/login` | Public | Login customer or business, return JWT + user |
| `GET` | `/api/auth/me` | Auth | Get current authenticated user profile |
| `POST` | `/api/auth/forgot-password` | Public | Simulated OTP / password reset request |

#### Public Deal Discovery Routes (`/api/deals`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/deals` | Public | List active, non-expired deals; supports `?lat=&lng=&radiusKm=&area=&category=&q=` |
| `GET` | `/api/deals/:id` | Public | Get single deal details, shop info, and related active deals |

#### Business Listing Routes (`/api/listings`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/listings/mine` | Business | List all listings owned by authenticated business |
| `POST` | `/api/listings` | Business | Create new leftover food listing; emits `listing:created` |
| `PATCH` | `/api/listings/:id` | Business | Edit price, quantity, deadline, or toggle `active`/`paused`; emits `stock:updated` |
| `DELETE` | `/api/listings/:id` | Business | Delete listing |

#### Order Routes (`/api/orders`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/orders` | Customer | Place order(s) with **atomic stock decrement** (`quantity >= reqQty`); emits `stock:updated` & `order:created` |
| `GET` | `/api/orders/customer` | Customer | List customer's orders (filterable by active/past) |
| `GET` | `/api/orders/business` | Business | List business's incoming & active orders |
| `GET` | `/api/orders/:id` | Customer/Business | Get full order details (owner-verified) |
| `PATCH` | `/api/orders/:id/status` | Business | Advance status (`Accepted`, `Preparing`, `Ready`, `Out for Delivery`, `Completed`, `Delivered`, `Rejected`). Restores stock on `Rejected`; emits `order:statusUpdated` |
| `PATCH` | `/api/orders/:id/cancel` | Customer | Cancel `Pending` or `Accepted` order; restores stock & emits `stock:updated` + `order:statusUpdated` |
| `POST` | `/api/orders/:id/rating` | Customer | Submit 1–5 star rating + comment on `Completed`/`Delivered` order; updates shop `avgRating` |

#### Customer, Business Dashboard & Notification Routes
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` / `PATCH` | `/api/customer/profile` | Customer | Get/update profile, addresses, notification preferences |
| `GET` / `POST` | `/api/customer/favourites/:businessId` | Customer | List favourites or toggle a shop favourite |
| `GET` | `/api/business/dashboard` | Business | Return today's orders count, recovered revenue (`Rs.`), meals saved, and recent orders |
| `GET` / `PATCH` | `/api/notifications` | Auth | Fetch user notifications, mark one or all as read |

### 5.3 Oversell Prevention Logic (Atomic Mongoose Update)
When a customer submits `POST /api/orders`:
```js
const updated = await FoodListing.findOneAndUpdate(
  {
    _id: item.listingId,
    status: 'active',
    pickupDeadline: { $gt: new Date() },
    quantity: { $gte: item.quantity }
  },
  { $inc: { quantity: -item.quantity } },
  { new: true }
);
if (!updated) {
  // Roll back any earlier items in this order and return 409 Conflict
}
if (updated.quantity === 0) {
  updated.status = 'sold_out';
  await updated.save();
}
```
Immediately after commit, emit `stock:updated` via Socket.io so all open `ExploreDeals`, `FoodDetails`, and `ShoppingCart` views reflect the new quantity.

---

## 6. Real-Time Architecture (Socket.io)

- **Rooms:**
  - `deals:feed` — Joined by users on `ExploreDeals` / `FoodDetails` / `ShoppingCart`.
  - `user:<userId>` — Joined on login for personal order updates and notifications.
- **Server → Client Events:**
  - `stock:updated` `{ listingId, quantity, status }`
  - `listing:created` `{ listing }`
  - `listing:expired` `{ listingId }`
  - `order:created` `{ order }` (to `user:<businessId>`)
  - `order:statusUpdated` `{ orderId, status, statusHistory }` (to `user:<customerId>` and `user:<businessId>`)
  - `notification:new` `{ notification }`

---

## 7. Implementation & Panel Conversion Plan

1. **Phase 1 — Backend Scaffold (`server/`):**
   - Initialize `server/package.json` (`express`, `mongoose`, `socket.io`, `bcryptjs`, `jsonwebtoken`, `cors`, `dotenv`).
   - Implement `db.js`, the 4 Mongoose models, auth middleware, all Express routes, and `socket.js`.
2. **Phase 2 — Frontend Scaffold (`client/`):**
   - Initialize React + Vite (`react-router-dom`, `tailwindcss`, `lucide-react`, `socket.io-client`, `leaflet`).
   - Configure Tailwind theme tokens from `left_no_crumbs_design_system.md` + `manifest.json` / `sw.js`.
   - Build `AuthContext`, `CartContext`, `SocketContext`, and shared layout components.
3. **Phase 3 — Convert Public & Auth Panels (5 panels):**
   - Convert `landing_page`, `customer_login`, `customer_sign_up`, `business_login`, `business_registration` and wire to `/api/auth/*`.
4. **Phase 4 — Convert Business Portal Panels (5 panels):**
   - Convert `business_dashboard`, `add_leftover_food`, `my_food_listings`, `orders`, `order_details` and wire to `/api/listings/*`, `/api/orders/business`, and Socket.io.
5. **Phase 5 — Convert Customer App Panels (9 panels) + Rating Modal:**
   - Convert `explore_deals`, `food_details`, `shopping_cart`, `checkout`, `my_orders`, `customer_order_details` (with new `RatingModal`), `my_favourites`, `customer_profile`, `notifications` and wire to Express + Socket.io.
6. **Phase 6 — End-to-End Verification:**
   - Verify concurrent checkout oversell prevention, auto-expiry job, Pickup vs. Shop Delivery flows, and PWA installability.
