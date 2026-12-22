const express = require('express')
const { protect } = require('../middleware/auth')
const { buildOrderEmailHtml, isPlaceholder, sendEmail } = require('../utils/sendEmail')

const router = express.Router()
const asyncRoute = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next)

router.post('/confirm', protect, asyncRoute(async (req, res) => {
  const {
    name,
    email,
    cartItems,
    items,
    total,
    orderNumber,
    deliveryFee,
    fulfilmentType,
    paymentMethod,
  } = req.body || {}

  const customerName = String(name || req.user?.name || 'Customer').trim()
  const customerEmail = String(email || req.user?.email || '').trim()
  const orderItems = Array.isArray(cartItems) ? cartItems : Array.isArray(items) ? items : []

  if (!customerEmail) {
    return res.status(400).json({ message: 'Customer email is required to send confirmation.' })
  }
  if (orderItems.length === 0) {
    return res.status(400).json({ message: 'Order items are required to send confirmation.' })
  }

  const subtotal = orderItems.reduce((sum, item) => {
    const unitPrice = Number(item?.discountedPrice ?? item?.unitPrice ?? item?.price ?? 0)
    const qty = Number(item?.quantity ?? item?.qty ?? 1)
    return sum + unitPrice * qty
  }, 0)
  const fee = Number(deliveryFee || 0)
  const computedTotal = Number.isFinite(Number(total)) && Number(total) > 0
    ? Number(total)
    : subtotal + (Number.isFinite(fee) ? fee : 0)

  const customerHtml = buildOrderEmailHtml({
    customerName,
    orderNumber,
    items: orderItems,
    subtotal,
    deliveryFee: fee,
    total: computedTotal,
    fulfilmentType,
    paymentMethod,
    heading: 'Order Confirmation',
  })

  await sendEmail(customerEmail, 'Order Confirmation', customerHtml)

  const adminEmail = !isPlaceholder(process.env.ADMIN_EMAIL)
    ? process.env.ADMIN_EMAIL
    : process.env.EMAIL_USER
  const adminHtml = buildOrderEmailHtml({
    customerName,
    orderNumber,
    items: orderItems,
    subtotal,
    deliveryFee: fee,
    total: computedTotal,
    fulfilmentType,
    paymentMethod,
    heading: 'New Order Received',
  })

  await sendEmail(adminEmail, 'New Order Received', adminHtml)

  return res.status(200).json({ message: 'Order confirmation emails sent successfully.' })
}))

module.exports = router
