const mongoose = require('mongoose')

const orderItemSchema = new mongoose.Schema({
  listingId: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodListing', required: true },
  title: { type: String, required: true },
  unitPrice: { type: Number, required: true, min: 1 },
  quantity: { type: Number, required: true, min: 1 },
}, { _id: false })

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: { type: [orderItemSchema], required: true },
  fulfilmentType: { type: String, enum: ['pickup', 'delivery'], required: true },
  deliveryAddress: {
    addressLine: { type: String, trim: true },
    area: { type: String, trim: true },
    city: { type: String, trim: true },
    notes: { type: String, trim: true },
  },
  paymentMethod: { type: String, enum: ['jazzcash', 'easypaisa', 'cash', 'stripe'], required: true },
  paymentStatus: { type: String, enum: ['paid_simulated', 'paid_stripe', 'pending_cash'], required: true },
  stripePaymentIntentId: { type: String, trim: true },
  subtotal: { type: Number, required: true, min: 0 },
  deliveryFee: { type: Number, default: 0, min: 0 },
  totalAmount: { type: Number, required: true, min: 0 },
  status: {
    type: String,
    enum: ['Pending', 'Accepted', 'Preparing', 'Ready', 'Out for Delivery', 'Completed', 'Delivered', 'Rejected', 'Cancelled'],
    default: 'Pending',
  },
  rejectionReason: { type: String, trim: true },
  statusHistory: [{
    status: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
  }],
  rating: {
    score: { type: Number, min: 1, max: 5 },
    comment: { type: String, trim: true, maxlength: 500 },
    createdAt: { type: Date },
  },
}, { timestamps: true })

orderSchema.index({ customerId: 1, createdAt: -1 })
orderSchema.index({ businessId: 1, status: 1, createdAt: -1 })

module.exports = mongoose.model('Order', orderSchema)
