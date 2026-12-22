const express = require('express')
const mongoose = require('mongoose')
const Stripe = require('stripe')
const FoodListing = require('../models/FoodListing')
const { protect, requireRole } = require('../middleware/auth')
const { isPlaceholder } = require('../utils/sendEmail')

const router = express.Router()
const asyncRoute = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next)
const fail = (status, message) => Object.assign(new Error(message), { status })

function getStripeClient() {
  const key = process.env.STRIPE_SECRET_KEY
  if (isPlaceholder(key) || !String(key).trim().startsWith('sk_')) {
    throw fail(400, 'Stripe is not configured. Add a valid STRIPE_SECRET_KEY in server/.env.')
  }
  return new Stripe(String(key).trim())
}

router.post('/create-payment-intent', protect, requireRole('customer'), asyncRoute(async (req, res) => {
  const cartItems = Array.isArray(req.body?.cartItems)
    ? req.body.cartItems
    : Array.isArray(req.body?.items)
      ? req.body.items
      : null

  if (!cartItems || cartItems.length === 0) {
    return res.status(400).json({ message: 'Cart items are required to create a payment intent.' })
  }

  let itemsTotal = 0
  for (const item of cartItems) {
    const qty = Number(item?.quantity ?? item?.qty ?? 1)
    if (!Number.isFinite(qty) || qty <= 0) {
      return res.status(400).json({ message: 'Each cart item must have a valid positive quantity.' })
    }

    const itemId = item?.listingId || item?.id || item?._id
    let unitPrice = Number(item?.discountedPrice ?? item?.unitPrice ?? item?.price)
    if (itemId && mongoose.Types.ObjectId.isValid(itemId)) {
      const listing = await FoodListing.findById(itemId).select('discountedPrice')
      if (listing && Number.isFinite(listing.discountedPrice) && listing.discountedPrice > 0) {
        unitPrice = listing.discountedPrice
      }
    }

    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      return res.status(400).json({ message: 'Each cart item must have a valid positive price.' })
    }
    itemsTotal += unitPrice * qty
  }

  const deliveryFee = req.body?.fulfilmentType === 'delivery'
    ? Math.max(0, Number(req.body?.deliveryFee || 0))
    : 0
  const totalAmount = itemsTotal + (Number.isFinite(deliveryFee) ? deliveryFee : 0)

  if (!Number.isFinite(totalAmount) || totalAmount <= 0) {
    return res.status(400).json({ message: 'Calculated payment total must be greater than zero.' })
  }

  const stripe = getStripeClient()
  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(totalAmount * 100),
    currency: (process.env.STRIPE_CURRENCY || 'usd').toLowerCase(),
    automatic_payment_methods: { enabled: true },
    metadata: {
      customerId: String(req.user._id),
      customerEmail: req.user.email,
    },
  })

  return res.status(200).json({
    clientSecret: paymentIntent.client_secret,
    paymentIntentId: paymentIntent.id,
    amount: totalAmount,
  })
}))

module.exports = router
