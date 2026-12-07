const mongoose = require('mongoose')

const addressSchema = new mongoose.Schema({
  label: { type: String, required: true, trim: true },
  addressLine: { type: String, required: true, trim: true },
  area: { type: String, required: true, trim: true },
  city: { type: String, default: 'Lahore', trim: true },
  isDefault: { type: Boolean, default: false },
})

const businessProfileSchema = new mongoose.Schema({
  shopName: { type: String, trim: true },
  category: { type: String, enum: ['Bakery', 'Sweet Shop', 'Restaurant', 'Cafe', 'Other'] },
  description: { type: String, trim: true, default: '' },
  addressLine: { type: String, trim: true },
  area: { type: String, trim: true },
  city: { type: String, default: 'Lahore', trim: true },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [74.3587, 31.5204] },
  },
  closingTime: { type: String, default: '22:30' },
  supportsDelivery: { type: Boolean, default: false },
  deliveryFee: { type: Number, default: 0, min: 0 },
  isApproved: { type: Boolean, default: true },
  avgRating: { type: Number, default: 0, min: 0, max: 5 },
  ratingCount: { type: Number, default: 0, min: 0 },
}, { _id: false })

const userSchema = new mongoose.Schema({
  role: { type: String, enum: ['customer', 'business'], required: true, index: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  savedAddresses: { type: [addressSchema], default: [] },
  favourites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  notificationPrefs: {
    orderUpdates: { type: Boolean, default: true },
    favouriteDeals: { type: Boolean, default: true },
    webPushEnabled: { type: Boolean, default: false },
  },
  businessProfile: { type: businessProfileSchema, default: undefined },
}, { timestamps: true })

userSchema.index({ 'businessProfile.location': '2dsphere' })

module.exports = mongoose.model('User', userSchema)
