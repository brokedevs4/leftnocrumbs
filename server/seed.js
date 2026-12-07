require('dotenv').config()

const bcrypt = require('bcryptjs')
const mongoose = require('mongoose')
const connectDB = require('./config/db')
const FoodListing = require('./models/FoodListing')
const User = require('./models/User')

const demoPassword = 'Password123!'
const businesses = [
  {
    name: 'Adeel Ahmed',
    email: 'business@example.com',
    phone: '+92 300 1234567',
    businessProfile: {
      shopName: 'Butter & Crumb',
      category: 'Bakery',
      description: 'Fresh Lahore bakery favourites rescued at the end of the day.',
      addressLine: '42 Main Boulevard, Gulberg III',
      area: 'Gulberg III',
      city: 'Lahore',
      supportsDelivery: true,
      deliveryFee: 150,
    },
  },
  {
    name: 'Sana Iqbal',
    email: 'mithai@example.com',
    phone: '+92 300 1234568',
    businessProfile: {
      shopName: 'Lahori Mithai House',
      category: 'Sweet Shop',
      addressLine: 'MM Alam Road, Gulberg',
      area: 'Gulberg',
      city: 'Lahore',
      supportsDelivery: false,
    },
  },
  {
    name: 'Bilal Ahmed',
    email: 'cafe@example.com',
    phone: '+92 300 1234569',
    businessProfile: {
      shopName: 'Daily Grind Cafe',
      category: 'Cafe',
      addressLine: 'Model Town Link Road',
      area: 'Model Town',
      city: 'Lahore',
      supportsDelivery: true,
      deliveryFee: 150,
    },
  },
]

const listings = [
  {
    businessEmail: 'business@example.com',
    title: 'Fresh Bakery Surprise Bag',
    description: 'A mix of croissants, pastries, and bread from today’s bake.',
    category: 'Bakery & Pastries',
    imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80',
    originalPrice: 1200,
    discountedPrice: 399,
    quantity: 8,
    pickupDeadline: '22:30',
  },
  {
    businessEmail: 'business@example.com',
    title: 'Butter Croissants (Box of 4)',
    description: 'Flaky butter croissants baked fresh this morning.',
    category: 'Bakery & Pastries',
    imageUrl: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=80',
    originalPrice: 900,
    discountedPrice: 350,
    quantity: 5,
    pickupDeadline: '22:30',
  },
  {
    businessEmail: 'mithai@example.com',
    title: 'Sweet Treats Box',
    description: 'Assorted mithai packed fresh at the end of the day.',
    category: 'Sweets & Mithai',
    imageUrl: 'https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=900&q=80',
    originalPrice: 900,
    discountedPrice: 320,
    quantity: 5,
    pickupDeadline: '21:45',
  },
  {
    businessEmail: 'cafe@example.com',
    title: 'Cafe Coffee & Snack Set',
    description: 'Coffee and a freshly baked snack, ready for evening pickup.',
    category: 'Beverages',
    imageUrl: 'https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=900&q=80',
    originalPrice: 800,
    discountedPrice: 275,
    quantity: 12,
    pickupDeadline: '20:30',
  },
]

function deadlineInLahore(time) {
  const [hour, minute] = time.split(':').map(Number)
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Karachi',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]))
  let deadline = new Date(Date.UTC(Number(values.year), Number(values.month) - 1, Number(values.day), hour, minute) - 5 * 60 * 60 * 1000)
  if (deadline <= new Date()) deadline = new Date(deadline.getTime() + 24 * 60 * 60 * 1000)
  return deadline
}

async function seed() {
  await connectDB()
  const passwordHash = await bcrypt.hash(demoPassword, 10)
  const businessUsers = new Map()

  for (const business of businesses) {
    const user = await User.findOneAndUpdate(
      { email: business.email },
      {
        $set: {
          role: 'business',
          name: business.name,
          email: business.email,
          phone: business.phone,
          passwordHash,
          businessProfile: business.businessProfile,
        },
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    )
    businessUsers.set(business.email, user)
  }

  await User.findOneAndUpdate(
    { email: 'customer@example.com' },
    {
      $set: {
        role: 'customer',
        name: 'Ayesha Khan',
        email: 'customer@example.com',
        phone: '+92 300 9876543',
        passwordHash,
        savedAddresses: [{
          label: 'Home',
          addressLine: '42 Main Boulevard',
          area: 'Gulberg III',
          city: 'Lahore',
          isDefault: true,
        }],
      },
    },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  )

  for (const listing of listings) {
    const business = businessUsers.get(listing.businessEmail)
    const pickupDeadline = deadlineInLahore(listing.pickupDeadline)

    await FoodListing.updateOne(
      { businessId: business._id, title: listing.title },
      {
        $set: { pickupDeadline },
        $setOnInsert: {
          businessId: business._id,
          title: listing.title,
          description: listing.description,
          category: listing.category,
          imageUrl: listing.imageUrl,
          originalPrice: listing.originalPrice,
          discountedPrice: listing.discountedPrice,
          initialQuantity: listing.quantity,
          quantity: listing.quantity,
          status: 'active',
        },
      },
      { upsert: true, runValidators: true },
    )
  }

  console.log('Seed complete.')
  console.log(`Demo customer: customer@example.com / ${demoPassword}`)
  console.log(`Demo business: business@example.com / ${demoPassword}`)
  console.log('Additional shops: mithai@example.com, cafe@example.com (same password).')
}

seed()
  .catch((error) => {
    console.error('Unable to seed the database.', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await mongoose.disconnect()
  })
