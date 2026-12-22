const FoodListing = require('../models/FoodListing')

async function deleteExpiredListings() {
  const result = await FoodListing.deleteMany({ pickupDeadline: { $lte: new Date() } })
  if (result.deletedCount > 0) {
    console.log(`Auto-deleted ${result.deletedCount} expired food listing(s).`)
  }
  return result.deletedCount
}

function startExpiryJob(intervalMs = 30 * 1000) {
  deleteExpiredListings().catch((err) => console.error('Initial expiry cleanup failed:', err.message))
  const timer = setInterval(() => {
    deleteExpiredListings().catch((err) => console.error('Expiry cleanup failed:', err.message))
  }, intervalMs)
  if (typeof timer.unref === 'function') timer.unref()
  return timer
}

module.exports = { deleteExpiredListings, startExpiryJob }
