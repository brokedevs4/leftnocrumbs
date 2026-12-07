const crypto = require('node:crypto')
const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const mongoose = require('mongoose')
const FoodListing = require('../models/FoodListing')
const Notification = require('../models/Notification')
const Order = require('../models/Order')
const User = require('../models/User')
const { protect, requireRole } = require('../middleware/auth')

const router = express.Router()
const asyncRoute = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next)
const fail = (status, message) => Object.assign(new Error(message), { status })
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id)

function publicUser(user) {
  const data = user.toObject ? user.toObject() : { ...user }
  delete data.passwordHash
  data.id = String(data._id)
  data._id = String(data._id)
  data.favourites = (data.favourites || []).map((id) => String(id._id || id))
  return data
}

function formatPickupDeadline(value) {
  if (!value) return ''
  return new Intl.DateTimeFormat('en-PK', {
    timeZone: 'Asia/Karachi',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value))
}

function dealDto(listing) {
  const data = listing.toObject ? listing.toObject() : { ...listing }
  const business = data.businessId && typeof data.businessId === 'object'
    && (data.businessId.businessProfile || data.businessId.name)
    ? data.businessId
    : null
  const businessId = business?._id || data.businessId
  const profile = business?.businessProfile || {}
  const id = String(data._id || data.id)

  return {
    ...data,
    _id: id,
    id,
    businessId: businessId ? String(businessId) : '',
    businessName: profile.shopName || business?.name || data.businessName || 'Local shop',
    area: profile.area || data.area || '',
    rating: profile.avgRating || data.rating || 0,
    ratingCount: profile.ratingCount || data.ratingCount || 0,
    distance: data.distance || 'Nearby',
    pickupDeadline: formatPickupDeadline(data.pickupDeadline) || data.pickupDeadline,
  }
}

function orderDto(order, business = null, customer = null) {
  const data = order.toObject ? order.toObject() : { ...order }
  const businessData = business || (data.businessId?.businessProfile || data.businessId?.name ? data.businessId : null)
  const customerData = customer || (data.customerId?.name ? data.customerId : null)
  const id = String(data._id || data.id)
  const items = (data.items || []).map((item) => ({
    ...item,
    listingId: String(item.listingId?._id || item.listingId),
  }))

  return {
    ...data,
    _id: id,
    id,
    businessId: String(businessData?._id || data.businessId),
    customerId: String(customerData?._id || data.customerId),
    businessName: businessData?.businessProfile?.shopName || businessData?.name || data.businessName || 'Local shop',
    customerName: customerData?.name || data.customerName || 'Customer',
    title: items.length === 1 ? items[0].title : `${items.length} rescued food items`,
    items,
  }
}

function parsePickupDeadline(value) {
  if (typeof value === 'string' && /^\d{1,2}:\d{2}$/.test(value)) {
    const [hour, minute] = value.split(':').map(Number)
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Karachi',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date())
    const values = Object.fromEntries(parts.map(({ type, value: part }) => [type, part]))
    let deadline = new Date(Date.UTC(Number(values.year), Number(values.month) - 1, Number(values.day), hour, minute) - 5 * 60 * 60 * 1000)
    if (deadline <= new Date()) deadline = new Date(deadline.getTime() + 24 * 60 * 60 * 1000)
    return deadline
  }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) throw fail(400, 'Enter a valid pickup deadline.')
  return date
}

function issueToken(user) {
  return jwt.sign({ sub: String(user._id) }, process.env.JWT_SECRET, { expiresIn: '7d' })
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

async function notify(userId, type, title, message, orderId) {
  return Notification.create({ userId, type, title, message, orderId })
}

async function restoreReservations(reservations) {
  for (const reservation of reservations) {
    const filter = { _id: reservation.listingId, status: 'sold_out' }
    const restored = await FoodListing.updateOne(filter, {
      $inc: { quantity: reservation.quantity },
      $set: { status: 'active' },
    })
    if (!restored.matchedCount) {
      await FoodListing.updateOne(
        { _id: reservation.listingId, status: 'active' },
        { $inc: { quantity: reservation.quantity } },
      )
    }
  }
}

function listingView(listing) {
  return FoodListing.findById(listing._id).populate('businessId', 'name businessProfile')
}

async function registerAccount(req, res, role) {
  const body = req.body || {}
  const name = role === 'business' ? body.ownerName?.trim() : body.name?.trim()
  const email = body.email?.trim().toLowerCase()
  const phone = body.phone?.trim()
  const password = body.password

  if (!name || !email || !phone || !password) throw fail(400, 'Name, email, phone, and password are required.')
  if (password.length < 6) throw fail(400, 'Password must be at least 6 characters.')

  const userData = {
    role,
    name,
    email,
    phone,
    passwordHash: await bcrypt.hash(password, 10),
  }

  if (role === 'business') {
    const shopName = body.shopName?.trim()
    const addressLine = body.address?.trim()
    if (!shopName || !addressLine) throw fail(400, 'Shop name and shop address are required.')
    const [area, city] = addressLine.split(',').map((part) => part.trim())
    userData.businessProfile = {
      shopName,
      category: body.category || 'Other',
      addressLine,
      area: area || addressLine,
      city: city || 'Lahore',
    }
  }

  const user = await User.create(userData)
  res.status(201).json({ token: issueToken(user), user: publicUser(user) })
}

router.post('/auth/customer/register', asyncRoute((req, res) => registerAccount(req, res, 'customer')))
router.post('/auth/business/register', asyncRoute((req, res) => registerAccount(req, res, 'business')))

router.post('/auth/login', asyncRoute(async (req, res) => {
  const email = req.body?.email?.trim().toLowerCase()
  const password = req.body?.password
  if (!email || !password) throw fail(400, 'Email and password are required.')

  const user = await User.findOne({ email }).select('+passwordHash')
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw fail(401, 'Email or password is incorrect.')
  }
  res.json({ token: issueToken(user), user: publicUser(user) })
}))

router.get('/auth/me', protect, (req, res) => res.json(publicUser(req.user)))
router.post('/auth/forgot-password', asyncRoute(async (req, res) => {
  if (!req.body?.email?.trim()) throw fail(400, 'Email is required.')
  res.json({ message: 'If an account exists for this email, reset instructions have been sent.' })
}))

router.get('/deals', asyncRoute(async (req, res) => {
  const filters = {
    status: 'active',
    quantity: { $gt: 0 },
    pickupDeadline: { $gt: new Date() },
  }
  if (req.query.category && req.query.category !== 'All') filters.category = req.query.category

  const listings = await FoodListing.find(filters)
    .sort({ createdAt: -1 })
    .populate('businessId', 'name businessProfile')
  const query = String(req.query.q || req.query.search || '').trim()
  const area = String(req.query.area || '').trim()
  const queryPattern = query ? new RegExp(escapeRegex(query), 'i') : null
  const areaPattern = area ? new RegExp(escapeRegex(area), 'i') : null
  const deals = listings.map(dealDto).filter((deal) => (
    (!queryPattern || queryPattern.test(deal.title) || queryPattern.test(deal.businessName))
    && (!areaPattern || areaPattern.test(deal.area))
  ))
  res.json(deals)
}))

router.get('/deals/:id', asyncRoute(async (req, res) => {
  if (!isValidId(req.params.id)) throw fail(404, 'Deal not found.')
  const listing = await FoodListing.findOne({
    _id: req.params.id,
    status: 'active',
    quantity: { $gt: 0 },
    pickupDeadline: { $gt: new Date() },
  }).populate('businessId', 'name businessProfile')
  if (!listing) throw fail(404, 'Deal not found.')

  const related = await FoodListing.find({
    _id: { $ne: listing._id },
    businessId: listing.businessId._id,
    status: 'active',
    quantity: { $gt: 0 },
    pickupDeadline: { $gt: new Date() },
  }).limit(4).populate('businessId', 'name businessProfile')
  res.json({ ...dealDto(listing), relatedDeals: related.map(dealDto) })
}))

router.get('/listings/mine', protect, requireRole('business'), asyncRoute(async (req, res) => {
  const listings = await FoodListing.find({ businessId: req.user._id })
    .sort({ createdAt: -1 })
    .populate('businessId', 'name businessProfile')
  res.json(listings.map(dealDto))
}))

router.post('/listings', protect, requireRole('business'), asyncRoute(async (req, res) => {
  const body = req.body || {}
  const title = body.title?.trim()
  const originalPrice = Number(body.originalPrice)
  const discountedPrice = Number(body.discountedPrice)
  const quantity = Number(body.quantity)
  if (!title) throw fail(400, 'Listing title is required.')
  if (!Number.isFinite(originalPrice) || originalPrice <= 0) throw fail(400, 'Original price must be greater than Rs. 0.')
  if (!Number.isFinite(discountedPrice) || discountedPrice <= 0 || discountedPrice >= originalPrice) {
    throw fail(400, 'Selling price must be greater than Rs. 0 and less than the original price.')
  }
  if (!Number.isInteger(quantity) || quantity < 1) throw fail(400, 'Available quantity must be at least 1.')

  const listing = await FoodListing.create({
    businessId: req.user._id,
    title,
    description: body.description || '',
    category: body.category,
    imageUrl: body.imageUrl || '',
    originalPrice,
    discountedPrice,
    initialQuantity: quantity,
    quantity,
    pickupDeadline: parsePickupDeadline(body.pickupDeadline),
  })
  res.status(201).json(dealDto(await listingView(listing)))
}))

router.patch('/listings/:id', protect, requireRole('business'), asyncRoute(async (req, res) => {
  if (!isValidId(req.params.id)) throw fail(404, 'Listing not found.')
  const listing = await FoodListing.findOne({ _id: req.params.id, businessId: req.user._id })
  if (!listing) throw fail(404, 'Listing not found.')

  const body = req.body || {}
  const allowed = ['title', 'description', 'category', 'imageUrl', 'originalPrice', 'discountedPrice', 'quantity', 'pickupDeadline', 'status']
  for (const key of allowed) {
    if (body[key] === undefined) continue
    if (key === 'pickupDeadline') listing[key] = parsePickupDeadline(body[key])
    else if (['originalPrice', 'discountedPrice', 'quantity'].includes(key)) listing[key] = Number(body[key])
    else listing[key] = body[key]
  }
  if (!listing.title.trim()) throw fail(400, 'Listing title is required.')
  if (listing.originalPrice <= 0 || listing.discountedPrice <= 0 || listing.discountedPrice >= listing.originalPrice) {
    throw fail(400, 'Selling price must be greater than Rs. 0 and less than the original price.')
  }
  if (!Number.isInteger(listing.quantity) || listing.quantity < 0) throw fail(400, 'Quantity must be zero or more.')
  if (listing.quantity === 0 && !body.status) listing.status = 'sold_out'
  if (listing.quantity > 0 && listing.status === 'sold_out' && !body.status) listing.status = 'active'

  await listing.save()
  res.json(dealDto(await listingView(listing)))
}))

router.delete('/listings/:id', protect, requireRole('business'), asyncRoute(async (req, res) => {
  if (!isValidId(req.params.id)) throw fail(404, 'Listing not found.')
  const listing = await FoodListing.findOneAndDelete({ _id: req.params.id, businessId: req.user._id })
  if (!listing) throw fail(404, 'Listing not found.')
  res.json({ message: 'Listing deleted.' })
}))

router.post('/orders', protect, requireRole('customer'), asyncRoute(async (req, res) => {
  const body = req.body || {}
  if (!Array.isArray(body.items) || body.items.length === 0) throw fail(400, 'Add at least one item to your order.')
  if (!['pickup', 'delivery'].includes(body.fulfilmentType)) throw fail(400, 'Choose pickup or delivery.')
  if (!['jazzcash', 'easypaisa', 'cash'].includes(body.paymentMethod)) throw fail(400, 'Choose a supported payment method.')
  if (body.fulfilmentType === 'delivery' && !body.deliveryAddress?.addressLine?.trim()) {
    throw fail(400, 'A delivery address is required.')
  }

  const requested = new Map()
  for (const item of body.items) {
    if (!isValidId(item.listingId) || !Number.isInteger(Number(item.quantity)) || Number(item.quantity) < 1) {
      throw fail(400, 'Each order item must have a valid listing and positive whole-number quantity.')
    }
    requested.set(item.listingId, (requested.get(item.listingId) || 0) + Number(item.quantity))
  }

  const reservations = []
  const groups = new Map()
  const createdOrders = []
  const now = new Date()
  try {
    for (const [listingId, quantity] of requested) {
      const current = await FoodListing.findById(listingId).populate('businessId', 'name businessProfile')
      if (!current || current.status !== 'active' || current.pickupDeadline <= now) {
        throw fail(409, 'One or more deals are no longer available.')
      }
      if (body.fulfilmentType === 'delivery' && !current.businessId.businessProfile?.supportsDelivery) {
        throw fail(400, `${current.businessId.businessProfile?.shopName || 'This shop'} does not offer delivery.`)
      }

      const updated = await FoodListing.findOneAndUpdate({
        _id: listingId,
        status: 'active',
        pickupDeadline: { $gt: now },
        quantity: { $gte: quantity },
      }, { $inc: { quantity: -quantity } }, { new: true })
      if (!updated) throw fail(409, 'One or more deals have insufficient stock.')
      reservations.push({ listingId, quantity })

      if (updated.quantity === 0) {
        await FoodListing.updateOne({ _id: listingId, quantity: 0, status: 'active' }, { $set: { status: 'sold_out' } })
      }

      const businessId = String(current.businessId._id)
      if (!groups.has(businessId)) {
        groups.set(businessId, { business: current.businessId, items: [], subtotal: 0 })
      }
      const group = groups.get(businessId)
      group.items.push({
        listingId: current._id,
        title: current.title,
        unitPrice: current.discountedPrice,
        quantity,
      })
      group.subtotal += current.discountedPrice * quantity
    }

    for (const [businessId, group] of groups) {
      const deliveryFee = body.fulfilmentType === 'delivery'
        ? Number(group.business.businessProfile?.deliveryFee || 0)
        : 0
      const order = await Order.create({
        orderNumber: `LNC${Date.now().toString(36).toUpperCase()}${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
        customerId: req.user._id,
        businessId,
        items: group.items,
        fulfilmentType: body.fulfilmentType,
        deliveryAddress: body.fulfilmentType === 'delivery' ? body.deliveryAddress : undefined,
        paymentMethod: body.paymentMethod,
        paymentStatus: body.paymentMethod === 'cash' ? 'pending_cash' : 'paid_simulated',
        subtotal: group.subtotal,
        deliveryFee,
        totalAmount: group.subtotal + deliveryFee,
        status: 'Pending',
        statusHistory: [{ status: 'Pending', timestamp: new Date() }],
      })
      createdOrders.push({ order, business: group.business })
    }

    const responseOrders = []
    for (const item of createdOrders) {
      await notify(item.business._id, 'new_order', 'New order received', `${item.order.orderNumber} is waiting for your response.`, item.order._id)
      responseOrders.push(orderDto(item.order, item.business, req.user))
    }
    res.status(201).json({ orders: responseOrders, order: responseOrders[0] })
  } catch (error) {
    const createdOrderIds = createdOrders.map(({ order }) => order._id)
    if (createdOrderIds.length) {
      await Notification.deleteMany({ orderId: { $in: createdOrderIds } })
      await Order.deleteMany({ _id: { $in: createdOrderIds } })
    }
    await restoreReservations(reservations)
    throw error
  }
}))

router.get('/orders/customer', protect, requireRole('customer'), asyncRoute(async (req, res) => {
  const orders = await Order.find({ customerId: req.user._id })
    .sort({ createdAt: -1 })
    .populate('businessId', 'name businessProfile')
  res.json(orders.map((order) => orderDto(order)))
}))

router.get('/orders/business', protect, requireRole('business'), asyncRoute(async (req, res) => {
  const filters = { businessId: req.user._id }
  if (req.query.status) filters.status = req.query.status
  const orders = await Order.find(filters)
    .sort({ createdAt: -1 })
    .populate('businessId', 'name businessProfile')
    .populate('customerId', 'name')
  res.json(orders.map((order) => orderDto(order)))
}))

router.get('/orders/:id', protect, asyncRoute(async (req, res) => {
  if (!isValidId(req.params.id)) throw fail(404, 'Order not found.')
  const order = await Order.findById(req.params.id)
    .populate('businessId', 'name businessProfile')
    .populate('customerId', 'name')
  if (!order) throw fail(404, 'Order not found.')
  const ownerId = String(req.user._id)
  if (String(order.customerId._id) !== ownerId && String(order.businessId._id) !== ownerId) {
    throw fail(403, 'You cannot view this order.')
  }
  res.json(orderDto(order))
}))

const nextStatuses = {
  Pending: ['Accepted', 'Rejected'],
  Accepted: ['Preparing'],
  Preparing: ['Ready', 'Out for Delivery'],
  Ready: ['Completed'],
  'Out for Delivery': ['Delivered'],
}

router.patch('/orders/:id/status', protect, requireRole('business'), asyncRoute(async (req, res) => {
  if (!isValidId(req.params.id)) throw fail(404, 'Order not found.')
  const order = await Order.findOne({ _id: req.params.id, businessId: req.user._id })
  if (!order) throw fail(404, 'Order not found.')
  const status = req.body?.status
  if (!nextStatuses[order.status]?.includes(status)) throw fail(409, `Cannot change order status from ${order.status} to ${status}.`)

  const updated = await Order.findOneAndUpdate(
    { _id: order._id, status: order.status },
    {
      $set: { status, ...(status === 'Rejected' ? { rejectionReason: req.body?.rejectionReason || '' } : {}) },
      $push: { statusHistory: { status, timestamp: new Date() } },
    },
    { new: true },
  ).populate('businessId', 'name businessProfile').populate('customerId', 'name')
  if (!updated) throw fail(409, 'This order was updated by another request. Refresh and try again.')
  if (status === 'Rejected') {
    await restoreReservations(order.items.map((item) => ({ listingId: item.listingId, quantity: item.quantity })))
  }
  await notify(order.customerId, 'order_update', `Order ${status.toLowerCase()}`, `Your order ${order.orderNumber} is now ${status}.`, order._id)
  res.json(orderDto(updated, req.user))
}))

router.patch('/orders/:id/cancel', protect, requireRole('customer'), asyncRoute(async (req, res) => {
  if (!isValidId(req.params.id)) throw fail(404, 'Order not found.')
  const order = await Order.findOne({
    _id: req.params.id,
    customerId: req.user._id,
    status: { $in: ['Pending', 'Accepted'] },
  })
  if (!order) throw fail(409, 'This order can no longer be cancelled.')
  const updated = await Order.findOneAndUpdate(
    { _id: order._id, status: order.status },
    { $set: { status: 'Cancelled' }, $push: { statusHistory: { status: 'Cancelled', timestamp: new Date() } } },
    { new: true },
  ).populate('businessId', 'name businessProfile').populate('customerId', 'name')
  if (!updated) throw fail(409, 'This order was updated by another request. Refresh and try again.')
  await restoreReservations(order.items.map((item) => ({ listingId: item.listingId, quantity: item.quantity })))
  await notify(order.businessId, 'order_update', 'Order cancelled', `${order.orderNumber} was cancelled by the customer.`, order._id)
  res.json(orderDto(updated))
}))

router.post('/orders/:id/rating', protect, requireRole('customer'), asyncRoute(async (req, res) => {
  if (!isValidId(req.params.id)) throw fail(404, 'Order not found.')
  const score = Number(req.body?.score)
  if (!Number.isInteger(score) || score < 1 || score > 5) throw fail(400, 'Select a rating from 1 to 5 stars.')
  const order = await Order.findOneAndUpdate({
    _id: req.params.id,
    customerId: req.user._id,
    status: { $in: ['Completed', 'Delivered'] },
    'rating.score': { $exists: false },
  }, {
    $set: {
      rating: { score, comment: String(req.body?.comment || '').trim(), createdAt: new Date() },
    },
  }, { new: true }).populate('businessId', 'name businessProfile').populate('customerId', 'name')
  if (!order) throw fail(409, 'This order cannot be rated or has already been rated.')

  const [aggregate] = await Order.aggregate([
    { $match: { businessId: order.businessId, 'rating.score': { $exists: true } } },
    { $group: { _id: null, average: { $avg: '$rating.score' }, count: { $sum: 1 } } },
  ])
  await User.updateOne({ _id: order.businessId }, {
    $set: {
      'businessProfile.avgRating': Math.round((aggregate?.average || 0) * 10) / 10,
      'businessProfile.ratingCount': aggregate?.count || 0,
    },
  })
  res.json(orderDto(order))
}))

router.get('/customer/profile', protect, requireRole('customer'), (req, res) => {
  res.json({
    profile: { name: req.user.name, phone: req.user.phone, email: req.user.email },
    savedAddresses: req.user.savedAddresses,
    notificationPrefs: {
      orderUpdates: req.user.notificationPrefs.orderUpdates,
      favouriteDeals: req.user.notificationPrefs.favouriteDeals,
      webPush: req.user.notificationPrefs.webPushEnabled,
    },
  })
})

router.patch('/customer/profile', protect, requireRole('customer'), asyncRoute(async (req, res) => {
  const body = req.body || {}
  const profile = body.profile || {}
  if (profile.name !== undefined) req.user.name = String(profile.name).trim()
  if (profile.phone !== undefined) req.user.phone = String(profile.phone).trim()
  if (profile.email !== undefined) req.user.email = String(profile.email).trim().toLowerCase()
  if (Array.isArray(body.savedAddresses)) req.user.savedAddresses = body.savedAddresses
  if (body.notificationPrefs) {
    req.user.notificationPrefs.orderUpdates = body.notificationPrefs.orderUpdates !== false
    req.user.notificationPrefs.favouriteDeals = body.notificationPrefs.favouriteDeals !== false
    if (body.notificationPrefs.webPush !== undefined) {
      req.user.notificationPrefs.webPushEnabled = Boolean(body.notificationPrefs.webPush)
    }
    if (body.notificationPrefs.webPushEnabled !== undefined) {
      req.user.notificationPrefs.webPushEnabled = Boolean(body.notificationPrefs.webPushEnabled)
    }
  }
  await req.user.save()
  res.json({
    profile: { name: req.user.name, phone: req.user.phone, email: req.user.email },
    savedAddresses: req.user.savedAddresses,
    notificationPrefs: {
      orderUpdates: req.user.notificationPrefs.orderUpdates,
      favouriteDeals: req.user.notificationPrefs.favouriteDeals,
      webPush: req.user.notificationPrefs.webPushEnabled,
    },
  })
}))

router.get('/customer/favourites', protect, requireRole('customer'), asyncRoute(async (req, res) => {
  const listings = await FoodListing.find({
    businessId: { $in: req.user.favourites },
    status: 'active',
    quantity: { $gt: 0 },
    pickupDeadline: { $gt: new Date() },
  }).sort({ createdAt: -1 }).populate('businessId', 'name businessProfile')
  res.json(listings.map(dealDto))
}))

router.post('/customer/favourites/:businessId', protect, requireRole('customer'), asyncRoute(async (req, res) => {
  const businessId = req.params.businessId
  if (!isValidId(businessId)) throw fail(400, 'Invalid business ID.')
  const business = await User.findOne({ _id: businessId, role: 'business' })
  if (!business) throw fail(404, 'Business not found.')

  const alreadyFavourite = req.user.favourites.some((id) => String(id) === businessId)
  if (alreadyFavourite) req.user.favourites.pull(business._id)
  else req.user.favourites.addToSet(business._id)
  await req.user.save()
  res.json({ businessId, isFavourite: !alreadyFavourite })
}))

router.get('/business/dashboard', protect, requireRole('business'), asyncRoute(async (req, res) => {
  const now = new Date()
  const start = new Date(now)
  start.setHours(0, 0, 0, 0)
  const end = new Date(start)
  end.setDate(end.getDate() + 1)
  const [todayOrders, completedOrders, meals, activeListings, activeListingRecords, recentOrders] = await Promise.all([
    Order.countDocuments({ businessId: req.user._id, createdAt: { $gte: start, $lt: end } }),
    Order.aggregate([
      { $match: { businessId: req.user._id, status: { $in: ['Completed', 'Delivered'] } } },
      { $group: { _id: null, revenue: { $sum: '$totalAmount' } } },
    ]),
    Order.aggregate([
      { $match: { businessId: req.user._id, status: { $nin: ['Rejected', 'Cancelled'] } } },
      { $unwind: '$items' },
      { $group: { _id: null, mealsSaved: { $sum: '$items.quantity' } } },
    ]),
    FoodListing.countDocuments({ businessId: req.user._id, status: 'active', quantity: { $gt: 0 } }),
    FoodListing.find({ businessId: req.user._id, status: 'active', quantity: { $gt: 0 } })
      .sort({ createdAt: -1 })
      .limit(6)
      .populate('businessId', 'name businessProfile'),
    Order.find({ businessId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('businessId', 'name businessProfile')
      .populate('customerId', 'name'),
  ])
  res.json({
    todayOrders,
    revenue: completedOrders[0]?.revenue || 0,
    mealsSaved: meals[0]?.mealsSaved || 0,
    activeListings,
    listings: activeListingRecords.map(dealDto),
    recentOrders: recentOrders.map((order) => orderDto(order)),
  })
}))

router.get('/notifications', protect, asyncRoute(async (req, res) => {
  const notifications = await Notification.find({ userId: req.user._id }).sort({ createdAt: -1 })
  res.json(notifications.map((notification) => ({
    ...notification.toObject(),
    id: String(notification._id),
    _id: String(notification._id),
    orderId: notification.orderId ? String(notification.orderId) : undefined,
  })))
}))

router.patch('/notifications', protect, asyncRoute(async (req, res) => {
  if (req.body?.all !== true) throw fail(400, 'Set all to true to mark every notification as read.')
  const result = await Notification.updateMany({ userId: req.user._id, isRead: false }, { $set: { isRead: true } })
  res.json({ modifiedCount: result.modifiedCount })
}))

router.patch('/notifications/:id', protect, asyncRoute(async (req, res) => {
  if (!isValidId(req.params.id)) throw fail(404, 'Notification not found.')
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { $set: { isRead: true } },
    { new: true },
  )
  if (!notification) throw fail(404, 'Notification not found.')
  res.json({ ...notification.toObject(), id: String(notification._id), _id: String(notification._id) })
}))

module.exports = router
