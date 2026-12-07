const mongoose = require('mongoose')

const foodListingSchema = new mongoose.Schema({
  businessId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true, default: '' },
  category: {
    type: String,
    enum: ['Bakery & Pastries', 'Sweets & Mithai', 'Meals & Savoury', 'Beverages', 'Surprise Bag'],
    required: true,
    index: true,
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
    default: 'active',
  },
}, { timestamps: true })

foodListingSchema.pre('validate', function calculateDiscount() {
  if (this.originalPrice > 0 && this.discountedPrice > 0) {
    this.discountPercent = Math.round(((this.originalPrice - this.discountedPrice) / this.originalPrice) * 100)
  }
  if (this.discountedPrice >= this.originalPrice) {
    this.invalidate('discountedPrice', 'Selling price must be less than original price.')
  }
})

foodListingSchema.index({ status: 1, pickupDeadline: 1 })

module.exports = mongoose.model('FoodListing', foodListingSchema)
