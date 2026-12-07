require('dotenv').config()

const cors = require('cors')
const express = require('express')
const mongoose = require('mongoose')
const connectDB = require('./config/db')
const errorHandler = require('./middleware/errorHandler')
const apiRoutes = require('./routes/api')

const app = express()
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }))
app.use(express.json({ limit: '1mb' }))

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  })
})
app.use('/api', apiRoutes)
app.use((req, res) => res.status(404).json({ message: 'Route not found.' }))
app.use(errorHandler)

async function startServer() {
  await connectDB()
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
