# Database Schema: Left No Crumbs (MongoDB + Mongoose)

**Database Name:** `leftnocrumbs`  
**ODM:** Mongoose  
**Related Docs:** [PRD.md](file:///D:/leftnocrumbs/docs/PRD.md) · [TRD.md](file:///D:/leftnocrumbs/docs/TRD.md) · [BACKEND_BLUEPRINT.md](file:///D:/leftnocrumbs/docs/BACKEND_BLUEPRINT.md)

---

## 1. Entity-Relationship Overview

```mermaid
erDiagram
  USER ||--o{ FOOD_LISTING : "publishes (businessId)"
  USER ||--o{ ORDER : "places (customerId)"
  USER ||--o{ ORDER : "receives (businessId)"
  USER ||--o{ NOTIFICATION : "receives (userId)"
  USER }o--o{ USER : "favourites (customer -> business)"
  FOOD_LISTING ||--o{ ORDER : "ordered in (items.listingId)"
  ORDER ||--o{ NOTIFICATION : "triggers (orderId)"

  USER {
    ObjectId _id PK
    string role "customer | business"
    string name
    string email UK
    string phone
    string passwordHash
    array savedAddresses
    array favourites
    object notificationPrefs
    object businessProfile
  }

  FOOD_LISTING {
    ObjectId _id PK
    ObjectId businessId FK
    string title
    string category
    number originalPrice
    number discountedPrice
    number discountPercent
    number initialQuantity
    number quantity
    date pickupDeadline
    string status "active | paused | expired | sold_out"
  }

  ORDER {
    ObjectId _id PK
    string orderNumber UK
    ObjectId customerId FK
    ObjectId businessId FK
    array items
    string fulfilmentType "pickup | delivery"
    object deliveryAddress
    string paymentMethod "jazzcash | easypaisa | cash"
    string paymentStatus "paid_simulated | pending_cash"
    number subtotal
    number deliveryFee
    number totalAmount
    string status
    array statusHistory
    object rating
  }

  NOTIFICATION {
    ObjectId _id PK
    ObjectId userId FK
    string type
    string title
    string message
    ObjectId orderId FK
    boolean isRead
  }
```

---

## 2. Mongoose Model Schemas (Copy-Ready)

### 2.1 `server/models/User.js`

```js
const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
  label: { type: String, required: true, trim: true },       // e.g. "Home", "Hostel"
  addressLine: { type: String, required: true, trim: true },
  area: { type: String, required: true, trim: true },        // e.g. "Gulberg III"
  city: { type: String, default: 'Lahore', trim: true },
  isDefault: { type: Boolean, default: false }
}, { _id: true });

const businessProfileSchema = new mongoose.Schema({
  shopName: { type: String, trim: true },
  category: {
    type: String,
    enum: ['Bakery', 'Sweet Shop', 'Restaurant', 'Cafe', 'Other']
  },
  description: { type: String, trim: true, default: '' },
  addressLine: { type: String, trim: true },
  area: { type: String, trim: true },
  city: { type: String, default: 'Lahore', trim: true },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [74.3587, 31.5204] } // [longitude, latitude]
  },
  closingTime: { type: String, default: '22:30' },
  supportsDelivery: { type: Boolean, default: false },
  deliveryFee: { type: Number, default: 0, min: 0 },
  isApproved: { type: Boolean, default: true }, // Auto-approved for MVP
  avgRating: { type: Number, default: 0, min: 0, max: 5 },
  ratingCount: { type: Number, default: 0, min: 0 }
}, { _id: false });

const userSchema = new mongoose.Schema({
  role: { type: String, enum: ['customer', 'business'], required: true, index: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true },
  passwordHash: { type: String, required: true },

  savedAddresses: { type: [addressSchema], default: [] },
  favourites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  notificationPrefs: {
    orderUpdates: { type: Boolean, default: true },
    favouriteDeals: { type: Boolean, default: true },
    webPushEnabled: { type: Boolean, default: false }
  },

  businessProfile: { type: businessProfileSchema, default: undefined }
}, { timestamps: true });

userSchema.index({ 'businessProfile.location': '2dsphere' });

module.exports = mongoose.model('User', userSchema);
```

---

### 2.2 `server/models/FoodListing.js`

```js
const mongoose = require('mongoose');

const foodListingSchema = new mongoose.Schema({
  businessId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true, default: '' },
  category: {
    type: String,
    enum: ['Bakery & Pastries', 'Sweets & Mithai', 'Meals & Savoury', 'Beverages', 'Surprise Bag'],
    required: true,
    index: true
  },
  imageUrl: { type: String, default: '' },
  originalPrice: { type: Number, required: true, min: 1 },
  discountedPrice: { type: Number, required: true, min: 1 },
  discountPercent: { type: Number, min: 1, max: 99 },
  initialQuantity: { type: Number, required: true, min: 1 },
  quantity: { type: Number, required: true, min: 0 },
  pickupDeadline: { type: Date, required: true },
  status: {
    type: String,
    enum: ['active', 'paused', 'expired', 'sold_out'],
    default: 'active'
  }
}, { timestamps: true });

// Auto-calculate discountPercent before saving
foodListingSchema.pre('save', function (next) {
  if (this.originalPrice > 0 && this.discountedPrice >= 0) {
    this.discountPercent = Math.round(
      ((this.originalPrice - this.discountedPrice) / this.originalPrice) * 100
    );
  }
  next();
});

// Fast lookup for Explore Deals feed & auto-expiry job
foodListingSchema.index({ status: 1, pickupDeadline: 1 });

module.exports = mongoose.model('FoodListing', foodListingSchema);
```

---

### 2.3 `server/models/Order.js`

```js
const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  listingId: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodListing', required: true },
  title: { type: String, required: true },
  unitPrice: { type: Number, required: true, min: 1 },
  quantity: { type: Number, required: true, min: 1 }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true }, // e.g. "LNC1024"
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: { type: [orderItemSchema], required: true },

  fulfilmentType: { type: String, enum: ['pickup', 'delivery'], required: true },
  deliveryAddress: {
    addressLine: { type: String, trim: true },
    area: { type: String, trim: true },
    city: { type: String, trim: true },
    notes: { type: String, trim: true }
  },

  paymentMethod: { type: String, enum: ['jazzcash', 'easypaisa', 'cash'], required: true },
  paymentStatus: { type: String, enum: ['paid_simulated', 'pending_cash'], required: true },

  subtotal: { type: Number, required: true, min: 0 },
  deliveryFee: { type: Number, default: 0, min: 0 },
  totalAmount: { type: Number, required: true, min: 0 },

  status: {
    type: String,
    enum: [
      'Pending',
      'Accepted',
      'Preparing',
      'Ready',
      'Out for Delivery',
      'Completed',
      'Delivered',
      'Rejected',
      'Cancelled'
    ],
    default: 'Pending'
  },
  rejectionReason: { type: String, trim: true },
  statusHistory: [{
    status: { type: String, required: true },
    timestamp: { type: Date, default: Date.now }
  }],

  rating: {
    score: { type: Number, min: 1, max: 5 },
    comment: { type: String, trim: true, maxlength: 500 },
    createdAt: { type: Date }
  }
}, { timestamps: true });

orderSchema.index({ customerId: 1, createdAt: -1 });
orderSchema.index({ businessId: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('Order', orderSchema);
```

---

### 2.4 `server/models/Notification.js`

```js
const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String,
    enum: ['order_update', 'new_order', 'deal_alert', 'system'],
    required: true
  },
  title: { type: String, required: true, trim: true },
  message: { type: String, required: true, trim: true },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  isRead: { type: Boolean, default: false }
}, { timestamps: true });

notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
```

---

## 3. Sample Documents

### Sample `User` (Business)
```json
{
  "_id": "6753a1b2c3d4e5f6a7b8c901",
  "role": "business",
  "name": "Tariq Mahmood",
  "email": "freshoven@leftnocrumbs.pk",
  "phone": "+92 300 4123456",
  "businessProfile": {
    "shopName": "Fresh Oven Bakery",
    "category": "Bakery",
    "description": "Freshly baked patties, pastries, and breads.",
    "addressLine": "24-B MM Alam Road",
    "area": "Gulberg III",
    "city": "Lahore",
    "location": { "type": "Point", "coordinates": [74.3512, 31.5102] },
    "closingTime": "22:30",
    "supportsDelivery": false,
    "deliveryFee": 0,
    "isApproved": true,
    "avgRating": 4.7,
    "ratingCount": 34
  }
}
```

### Sample `FoodListing`
```json
{
  "_id": "6753a1b2c3d4e5f6a7b8c910",
  "businessId": "6753a1b2c3d4e5f6a7b8c901",
  "title": "Chicken Patties (Box of 4)",
  "description": "Freshly baked today, flaky puff pastry with spiced chicken filling.",
  "category": "Bakery & Pastries",
  "imageUrl": "/uploads/chicken-patties.jpg",
  "originalPrice": 600,
  "discountedPrice": 240,
  "discountPercent": 60,
  "initialQuantity": 8,
  "quantity": 5,
  "pickupDeadline": "2026-12-07T17:00:00.000Z",
  "status": "active"
}
```

### Sample `Order`
```json
{
  "_id": "6753a1b2c3d4e5f6a7b8c920",
  "orderNumber": "LNC1026",
  "customerId": "6753a1b2c3d4e5f6a7b8c902",
  "businessId": "6753a1b2c3d4e5f6a7b8c901",
  "items": [
    {
      "listingId": "6753a1b2c3d4e5f6a7b8c910",
      "title": "Chicken Patties (Box of 4)",
      "unitPrice": 240,
      "quantity": 2
    }
  ],
  "fulfilmentType": "pickup",
  "paymentMethod": "jazzcash",
  "paymentStatus": "paid_simulated",
  "subtotal": 480,
  "deliveryFee": 0,
  "totalAmount": 480,
  "status": "Ready",
  "statusHistory": [
    { "status": "Pending", "timestamp": "2026-12-07T15:30:00.000Z" },
    { "status": "Accepted", "timestamp": "2026-12-07T15:32:00.000Z" },
    { "status": "Preparing", "timestamp": "2026-12-07T15:35:00.000Z" },
    { "status": "Ready", "timestamp": "2026-12-07T15:42:00.000Z" }
  ]
}
```

---

## 4. Index Strategy Summary

| Collection | Index | Query It Optimizes |
| :--- | :--- | :--- |
| `users` | `email: 1` (unique) | Login & duplicate registration check |
| `users` | `'businessProfile.location': '2dsphere'` | `$near` / `$geoWithin` nearby shop discovery |
| `foodlistings` | `{ status: 1, pickupDeadline: 1 }` | Active deals feed + 60-second auto-expiry job |
| `foodlistings` | `businessId: 1` | Business `My Food Listings` & dashboard |
| `orders` | `orderNumber: 1` (unique) | Order lookup by `#LNC...` |
| `orders` | `{ customerId: 1, createdAt: -1 }` | Customer `My Orders` history |
| `orders` | `{ businessId: 1, status: 1, createdAt: -1 }` | Business `Orders` queue & dashboard stats |
| `notifications` | `{ userId: 1, isRead: 1, createdAt: -1 }` | Unread badge count & notifications feed |
