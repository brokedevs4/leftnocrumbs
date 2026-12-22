import { createSlice } from '@reduxjs/toolkit'
import { isDealExpired } from '../utils/expiry'

function loadInitialCart() {
  try {
    const raw = localStorage.getItem('lnc_cart')
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((item) => !isDealExpired(item)) : []
  } catch {
    return []
  }
}

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: loadInitialCart(),
  },
  reducers: {
    addItem(state, action) {
      const payload = action.payload
      const deal = payload?.deal ? payload.deal : payload
      if (!deal || isDealExpired(deal)) return
      const quantity = Number(payload?.deal ? payload.quantity ?? 1 : 1)
      const id = deal.id || deal._id
      if (!id) return

      const limit = Number(deal.quantityLimit ?? deal.quantity ?? 99)
      const safeLimit = Number.isFinite(limit) && limit > 0 ? limit : 99
      const safeQty = Number.isFinite(quantity) && quantity > 0 ? quantity : 1

      const existing = state.items.find((item) => item.id === id)
      if (existing) {
        const itemLimit = Number(existing.quantityLimit ?? safeLimit)
        existing.quantity = Math.min(existing.quantity + safeQty, itemLimit)
      } else {
        state.items.push({
          ...deal,
          id,
          quantityLimit: safeLimit,
          quantity: Math.max(1, Math.min(safeQty, safeLimit)),
        })
      }
    },
    updateQuantity(state, action) {
      const { id, quantity } = action.payload || {}
      const item = state.items.find((entry) => entry.id === id)
      if (!item) return
      const limit = Number(item.quantityLimit ?? item.quantity)
      item.quantity = Math.max(1, Math.min(Number(quantity) || 1, limit))
    },
    removeItem(state, action) {
      const id = action.payload
      state.items = state.items.filter((item) => item.id !== id)
    },
    clearCart(state) {
      state.items = []
    },
    pruneExpiredItems(state) {
      const now = Date.now()
      state.items = state.items.filter((item) => !isDealExpired(item, now))
    },
  },
})

export const { addItem, updateQuantity, removeItem, clearCart, pruneExpiredItems } = cartSlice.actions

export const selectCartItems = (state) => state.cart.items
export const selectCartItemCount = (state) =>
  state.cart.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
export const selectCartSubtotal = (state) =>
  state.cart.items.reduce((sum, item) => sum + Number(item.discountedPrice || 0) * Number(item.quantity || 0), 0)

export default cartSlice.reducer
