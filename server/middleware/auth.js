const jwt = require('jsonwebtoken')
const User = require('../models/User')

async function protect(req, res, next) {
  const header = req.get('authorization') || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!token) return res.status(401).json({ message: 'Authentication required.' })

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    const userId = payload.sub || payload.id
    if (!userId) return res.status(401).json({ message: 'Invalid or expired authentication token.' })
    const user = await User.findById(userId)
    if (!user) return res.status(401).json({ message: 'Account no longer exists.' })
    req.user = user
    next()
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Invalid or expired authentication token.' })
    }
    next(error)
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have permission to perform this action.' })
    }
    next()
  }
}

module.exports = { protect, requireRole }
