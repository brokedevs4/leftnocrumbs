const express = require('express')
const {
  register,
  registerCustomer,
  registerBusiness,
  login,
  getMe,
  forgotPassword,
} = require('../controllers/authController')
const { protect } = require('../middleware/auth')

const router = express.Router()
const asyncRoute = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next)

router.post('/register', asyncRoute(register))
router.post('/customer/register', asyncRoute(registerCustomer))
router.post('/business/register', asyncRoute(registerBusiness))
router.post('/login', asyncRoute(login))
router.get('/me', protect, getMe)
router.post('/forgot-password', asyncRoute(forgotPassword))

module.exports = router
