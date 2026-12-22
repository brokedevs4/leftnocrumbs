require('dotenv').config()

const cors = require('cors')
const express = require('express')
const mongoose = require('mongoose')
const connectDB = require('./config/db')
const errorHandler = require('./middleware/errorHandler')
const { startExpiryJob } = require('./jobs/expireListings')
const authRoutes = require('./routes/authRoutes')
const paymentRoutes = require('./routes/paymentRoutes')
const orderRoutes = require('./routes/orderRoutes')
const apiRoutes = require('./routes/api')

const app = express()
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

app.use(cors({
  origin(origin, callback) {
    if (
      !origin
      || allowedOrigins.includes(origin)
      || (process.env.NODE_ENV !== 'production' && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))
    ) {
      return callback(null, true)
    }
    return callback(new Error('Not allowed by CORS'))
  },
  credentials: true,
}))
app.use(express.json({ limit: '1mb' }))

const healthHandler = (req, res) => {
  res.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  })
}

app.get('/health', healthHandler)
app.get('/api/health', healthHandler)
app.use('/api/auth', authRoutes)
app.use('/api/payment', paymentRoutes)
app.use('/api/order', orderRoutes)
app.use('/api', apiRoutes)
app.use((req, res) => res.status(404).json({ message: 'Route not found.' }))
app.use(errorHandler)

async function startServer() {
  await connectDB()
  startExpiryJob()
  const port = Number(process.env.PORT) || 5000
  return app.listen(port, () => console.log(`Left No Crumbs API listening on http://localhost:${port}`))
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Unable to start the API server.', error)
    process.exitCode = 1
  })
}

module.exports = { app, startServer }
