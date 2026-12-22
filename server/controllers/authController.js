const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../models/User')

const fail = (status, message) => Object.assign(new Error(message), { status })

function publicUser(user) {
  const data = user.toObject ? user.toObject() : { ...user }
  delete data.passwordHash
  data.id = String(data._id)
  data._id = String(data._id)
  data.favourites = (data.favourites || []).map((id) => String(id._id || id))
  return data
}

function issueToken(user) {
  if (!process.env.JWT_SECRET) {
    throw fail(500, 'JWT_SECRET is not configured.')
  }
  return jwt.sign(
    { sub: String(user._id), id: String(user._id), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1d' },
  )
}

async function registerAccount(req, res, forcedRole) {
  const body = req.body || {}
  const role = forcedRole || (body.role === 'business' ? 'business' : 'customer')
  const name = role === 'business' ? body.ownerName?.trim() || body.name?.trim() : body.name?.trim()
  const email = body.email?.trim().toLowerCase()
  const phone = body.phone?.trim()
  const password = body.password

  if (!name || !email || !phone || !password) {
    throw fail(400, 'Name, email, phone, and password are required.')
  }
  if (typeof password !== 'string' || password.length < 6) {
    throw fail(400, 'Password must be at least 6 characters.')
  }

  let businessProfile
  if (role === 'business') {
    const shopName = body.shopName?.trim()
    const addressLine = body.address?.trim()
    if (!shopName || !addressLine) {
      throw fail(400, 'Shop name and shop address are required.')
    }
    const [area, city] = addressLine.split(',').map((part) => part.trim())
    businessProfile = {
      shopName,
      category: body.category || 'Other',
      addressLine,
      area: area || addressLine,
      city: city || 'Lahore',
    }
  }

  const existingUser = await User.findOne({ email })
  if (existingUser) {
    return res.status(409).json({ message: 'User already exists with this email.' })
  }

  const userData = {
    role,
    name,
    email,
    phone,
    passwordHash: await bcrypt.hash(password, 10),
    ...(businessProfile ? { businessProfile } : {}),
  }

  const user = await User.create(userData)
  const safeUser = publicUser(user)
  return res.status(201).json({
    message: 'User registered successfully.',
    token: issueToken(user),
    name: user.name,
    email: user.email,
    user: safeUser,
  })
}

async function register(req, res) {
  return registerAccount(req, res)
}

async function registerCustomer(req, res) {
  return registerAccount(req, res, 'customer')
}

async function registerBusiness(req, res) {
  return registerAccount(req, res, 'business')
}

async function login(req, res) {
  const email = req.body?.email?.trim().toLowerCase()
  const password = req.body?.password
  const requestedRole = req.body?.role

  if (!email || !password) {
    throw fail(400, 'Email and password are required.')
  }

  const user = await User.findOne({ email }).select('+passwordHash')
  if (!user) {
    return res.status(404).json({ message: 'User not found.' })
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash)
  if (!isMatch) {
    return res.status(401).json({ message: 'Wrong password.' })
  }

  if ((requestedRole === 'customer' || requestedRole === 'business') && user.role !== requestedRole) {
    const portalMessage = user.role === 'business'
      ? 'This account is registered as a business. Please log in through the Business portal.'
      : 'This account is registered as a customer. Please log in through the Customer login page.'
    return res.status(403).json({ message: portalMessage })
  }

  const safeUser = publicUser(user)
  return res.status(200).json({
    message: 'Login successful.',
    token: issueToken(user),
    name: user.name,
    email: user.email,
    user: safeUser,
  })
}

function getMe(req, res) {
  return res.status(200).json(publicUser(req.user))
}

async function forgotPassword(req, res) {
  if (!req.body?.email?.trim()) {
    throw fail(400, 'Email is required.')
  }
  return res.status(200).json({
    message: 'If an account exists for this email, reset instructions have been sent.',
  })
}

module.exports = {
  publicUser,
  issueToken,
  register,
  registerCustomer,
  registerBusiness,
  login,
  getMe,
  forgotPassword,
}
