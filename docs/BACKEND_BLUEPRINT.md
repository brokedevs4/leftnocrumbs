# Backend Blueprint: Left No Crumbs

**Stack:** Node.js + Express + MongoDB (Mongoose) + Socket.io + JWT + Multer (local `/uploads` or image URL for food photos)  
**Related Docs:** [PRD.md](file:///D:/leftnocrumbs/docs/PRD.md) · [TRD.md](file:///D:/leftnocrumbs/docs/TRD.md)

---

## 1. Folder Structure (`server/`)

Designed so a 3-person team can work in parallel across **Auth/Discovery**, **Listings/Dashboard**, and **Orders/Sockets** with minimal merge conflicts:

```text
server/
├── config/
│   └── db.js                   # Mongoose connection helper
├── middleware/
│   ├── auth.js                 # protect (JWT) + requireRole('customer' | 'business')
│   ├── upload.js               # Multer config for food listing images -> /uploads
│   └── errorHandler.js         # Central Express error formatter
├── models/
│   ├── User.js                 # Customers + Businesses (with 2dsphere geo index)
│   ├── FoodListing.js          # Surplus food deals
│   ├── Order.js                # Orders, hybrid fulfilment, simulated payment, rating
│   └── Notification.js         # In-app notifications
├── controllers/
│   ├── authController.js       # Module A
│   ├── dealController.js       # Module A
│   ├── customerController.js   # Module A
│   ├── listingController.js    # Module B
│   ├── businessController.js   # Module B
│   ├── orderController.js      # Module C
│   └── notificationController.js # Module C
├── routes/
│   ├── authRoutes.js
│   ├── dealRoutes.js
│   ├── customerRoutes.js
│   ├── listingRoutes.js
│   ├── businessRoutes.js
│   ├── orderRoutes.js
│   └── notificationRoutes.js
├── jobs/
│   └── expireListings.js       # 60s interval to auto-expire past-deadline listings
├── uploads/                    # Local uploaded food images (served statically)
├── socket.js                   # Socket.io initialization, rooms, and event emitters
├── server.js                   # Express app, DB boot, routes, HTTP + Socket.io server
├── .env.example
└── package.json
```

---

## 2. Environment & Dependencies

### `package.json` Dependencies
- **Core:** `express`, `mongoose`, `dotenv`, `cors`
- **Auth & Security:** `bcryptjs`, `jsonwebtoken`
- **Real-Time & Uploads:** `socket.io`, `multer`
- **Dev:** `nodemon`

### `.env.example`
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/leftnocrumbs
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

---

## 3. Core Boot & Middleware Blueprint

### 3.1 `config/db.js`
- Calls `await mongoose.connect(process.env.MONGO_URI)`.
- Logs connected host/database name; exits process (`process.exit(1)`) on failure.

### 3.2 `server.js`
1. Load `dotenv.config()`.
2. Connect to MongoDB via `connectDB()`.
3. Create Express `app` and wrap with `http.createServer(app)`.
4. Initialize Socket.io via `initSocket(server)` and attach `io` (or helper) so controllers can emit events.
5. Apply middleware:
   - `cors({ origin: process.env.CLIENT_URL, credentials: true })`
   - `express.json()`
   - `app.use('/uploads', express.static('uploads'))`
6. Mount routes:
   - `/api/auth` → `authRoutes`
   - `/api/deals` → `dealRoutes`
   - `/api/customer` → `customerRoutes`
   - `/api/listings` → `listingRoutes`
   - `/api/business` → `businessRoutes`
   - `/api/orders` → `orderRoutes`
   - `/api/notifications` → `notificationRoutes`
7. Mount `errorHandler` last.
8. Start `startExpiryJob(io)` (runs every 60 seconds).
9. `server.listen(process.env.PORT || 5000)`.

### 3.3 `middleware/auth.js`
- `protect(req, res, next)`:
  - Reads `Authorization: Bearer <token>`.
  - Verifies JWT with `process.env.JWT_SECRET`.
  - Attaches `req.user = { id, role }` (or loads user without `passwordHash`).
  - Returns `401` if missing/invalid.
- `requireRole(...roles)`:
  - Checks `roles.includes(req.user.role)`.
  - Returns `403` if unauthorized.

---

## 4. Mongoose Models Blueprint

### 4.1 `models/User.js`
- `role`: `'customer' | 'business'` (required)
- `name`, `email` (unique, lowercase), `phone`, `passwordHash`
- `savedAddresses`: `[{ label, addressLine, area, city, isDefault }]`
- `favourites`: `[ObjectId]` (ref `'User'`, business IDs)
- `notificationPrefs`: `{ orderUpdates: true, favouriteDeals: true, webPushEnabled: false }`
- `businessProfile`:
  - `shopName`, `category`, `description`, `addressLine`, `area`, `city`
  - `location`: GeoJSON `{ type: 'Point', coordinates: [lng, lat] }` (**`2dsphere` index**)
  - `closingTime` (e.g., `"22:30"`)
  - `supportsDelivery` (`Boolean`, default `false`)
  - `deliveryFee` (`Number`, default `0`)
  - `isApproved` (`Boolean`, default `true` — auto-approved for MVP)
  - `avgRating` (`Number`, default `0`), `ratingCount` (`Number`, default `0`)

### 4.2 `models/FoodListing.js`
- `businessId` (`ObjectId` ref `'User'`, indexed)
- `title`, `description`, `category`, `imageUrl`
- `originalPrice`, `discountedPrice`, `discountPercent`
- `initialQuantity`, `quantity` (`min: 0`)
- `pickupDeadline` (`Date`, indexed)
- `status`: `'active' | 'paused' | 'expired' | 'sold_out'` (default `'active'`, indexed)

### 4.3 `models/Order.js`
- `orderNumber`: unique string (e.g., `LNC1024`)
- `customerId`, `businessId` (`ObjectId` ref `'User'`, indexed)
- `items`: `[{ listingId, title, unitPrice, quantity }]`
- `fulfilmentType`: `'pickup' | 'delivery'`
- `deliveryAddress`: `{ addressLine, area, city, notes }`
- `paymentMethod`: `'jazzcash' | 'easypaisa' | 'cash'`
- `paymentStatus`: `'paid_simulated' | 'pending_cash'`
- `subtotal`, `deliveryFee`, `totalAmount`
- `status`: `'Pending' | 'Accepted' | 'Preparing' | 'Ready' | 'Out for Delivery' | 'Completed' | 'Delivered' | 'Rejected' | 'Cancelled'`
- `rejectionReason`: `String`
- `statusHistory`: `[{ status, timestamp }]`
- `rating`: `{ score (1–5), comment, createdAt }`

### 4.4 `models/Notification.js`
- `userId` (`ObjectId` ref `'User'`, indexed)
- `type`: `'order_update' | 'new_order' | 'deal_alert' | 'system'`
- `title`, `message`, `orderId` (`ObjectId` ref `'Order'`), `isRead` (`Boolean`, default `false`)

---

## 5. Module-by-Module API & Logic Blueprint

### Module A: Accounts & Discovery
| Endpoint | Auth | Logic & Behavior |
| :--- | :--- | :--- |
| `POST /api/auth/customer/register` | Public | Hash password with `bcryptjs`, create `User` (`role: 'customer'`), return `{ token, user }`. |
| `POST /api/auth/business/register` | Public | Hash password, create `User` (`role: 'business'`, `isApproved: true`, GeoJSON `location`), return `{ token, user }`. |
| `POST /api/auth/login` | Public | Verify email + password (optionally filter by `role`), return `{ token, user }`. |
| `GET /api/auth/me` | `protect` | Return current user without `passwordHash`. |
| `POST /api/auth/forgot-password` | Public | Simulated password reset / OTP verification response for MVP. |
| `GET /api/deals` | Public | Query `FoodListing` where `status: 'active'`, `quantity > 0`, `pickupDeadline > now`. Populate `businessId` (`businessProfile`). Filter by `category`, text `q`, `area`, or sort by distance if `lat` & `lng` are provided. |
| `GET /api/deals/:id` | Public | Return listing + business details + up to 4 other active listings from the same shop/category. |
| `GET/PATCH /api/customer/profile` | `customer` | View or update name, phone, `savedAddresses`, and `notificationPrefs`. |
| `GET /api/customer/favourites` | `customer` | Return saved favourite businesses and their active listings. |
| `POST /api/customer/favourites/:businessId` | `customer` | Toggle `businessId` in `user.favourites` (`$addToSet` / `$pull`). |

### Module B: Shop Inventory & Dashboard
| Endpoint | Auth | Logic & Behavior |
| :--- | :--- | :--- |
| `GET /api/listings/mine` | `business` | Return all listings where `businessId === req.user.id`, sorted newest first. |
| `POST /api/listings` | `business` | Accept `multipart/form-data` (optional `image` file via Multer) or `imageUrl`. Compute `discountPercent`, set `initialQuantity = quantity`, save listing, emit `listing:created` to `deals:feed`. |
| `PATCH /api/listings/:id` | `business` | Verify ownership (`listing.businessId === req.user.id`). Update allowed fields (`discountedPrice`, `quantity`, `pickupDeadline`, `status`). Emit `stock:updated` to `deals:feed`. |
| `DELETE /api/listings/:id` | `business` | Verify ownership and delete listing; emit `listing:expired` to `deals:feed`. |
| `GET /api/business/dashboard` | `business` | Aggregate today's orders count, recovered revenue (`Completed`/`Delivered` sum), meals saved (item quantities), active listings count, and 5 most recent orders. |

### Module C: Orders, Payments & Real-Time
| Endpoint | Auth | Logic & Behavior |
| :--- | :--- | :--- |
| `POST /api/orders` | `customer` | **1.** Group/validate items belong to valid active listings.<br>**2.** For each item, run atomic `FoodListing.findOneAndUpdate({ _id, status: 'active', pickupDeadline: { $gt: now }, quantity: { $gte: qty } }, { $inc: { quantity: -qty } }, { new: true })`. If any fails, roll back earlier decrements and return `409 Conflict`.<br>**3.** If `quantity === 0`, set `status = 'sold_out'`.<br>**4.** Set `paymentStatus`: `'paid_simulated'` for `jazzcash`/`easypaisa`, `'pending_cash'` for `cash`.<br>**5.** Create `Order` (`status: 'Pending'`), create `Notification` for business, emit `stock:updated` (`deals:feed`) + `order:created` (`user:<businessId>`). |
| `GET /api/orders/customer` | `customer` | Return orders where `customerId === req.user.id`, newest first. |
| `GET /api/orders/business` | `business` | Return orders where `businessId === req.user.id`, filterable by `status`. |
| `GET /api/orders/:id` | `protect` | Return order if `customerId` or `businessId` matches `req.user.id`. |
| `PATCH /api/orders/:id/status` | `business` | Validate allowed transition (`Pending` → `Accepted`/`Rejected`, `Accepted` → `Preparing`, `Preparing` → `Ready`/`Out for Delivery`, `Ready`/`Out for Delivery` → `Completed`/`Delivered`). On `Rejected`, restore item quantities to `FoodListing` (if before deadline) and emit `stock:updated`. Create customer `Notification` and emit `order:statusUpdated` to `user:<customerId>`. |
| `PATCH /api/orders/:id/cancel` | `customer` | Allowed only when `status` is `Pending` or `Accepted`. Restore stock, set `Cancelled`, notify business, emit `stock:updated` + `order:statusUpdated`. |
| `POST /api/orders/:id/rating` | `customer` | Allowed once when `status` is `Completed` or `Delivered`. Save `rating: { score, comment, createdAt }`, recalculate business `avgRating` & `ratingCount`. |
| `GET /api/notifications` | `protect` | Return user's notifications, newest first. |
| `PATCH /api/notifications/read` | `protect` | Mark a single notification (`:id`) or all notifications as `isRead: true`. |

---

## 6. Socket.io & Auto-Expiry Job Blueprint

### 6.1 `socket.js`
- **Connection:** Client connects with optional JWT in `socket.handshake.auth.token`.
- **Rooms:**
  - `deals:feed` — Joined by clients browsing deals/cart.
  - `user:<userId>` — Joined automatically when authenticated.
- **Emitted Events:**
  - `stock:updated` → `{ listingId, quantity, status }` (to `deals:feed`)
  - `listing:created` → `{ listing }` (to `deals:feed`)
  - `listing:expired` → `{ listingId }` (to `deals:feed`)
  - `order:created` → `{ order }` (to `user:<businessId>`)
  - `order:statusUpdated` → `{ orderId, status, statusHistory }` (to `user:<customerId>` and `user:<businessId>`)
  - `notification:new` → `{ notification }` (to `user:<userId>`)

### 6.2 `jobs/expireListings.js`
- Runs `setInterval(..., 60 * 1000)`.
- Finds listings with `status: 'active'` and `pickupDeadline <= new Date()`.
- Updates them to `status: 'expired'` and emits `listing:expired` for each ID to `deals:feed`.

---

## 7. Recommended Build & Verification Order

1. **Setup:** `server/` init, `db.js`, `models/*`, `middleware/auth.js`, `server.js` health check (`GET /api/health`).
2. **Module A:** Auth register/login + public `GET /api/deals` + customer profile/favourites.
3. **Module B:** Business `POST /api/listings` + `GET /api/listings/mine` + `GET /api/business/dashboard`.
4. **Module C:** Atomic `POST /api/orders` + status transitions + cancellation/rejection stock restore + ratings + Socket.io + `expireListings.js`.
5. **Smoke Test:** Register 1 business & 2 customers, create a listing with `quantity: 1`, verify concurrent checkout returns `201` for first buyer and `409` for second buyer, and verify live Socket.io events fire.
