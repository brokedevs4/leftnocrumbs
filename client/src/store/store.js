import { configureStore } from '@reduxjs/toolkit'
import cartReducer from './cartSlice'

export const store = configureStore({
  reducer: {
    cart: cartReducer,
  },
})

store.subscribe(() => {
  try {
    localStorage.setItem('lnc_cart', JSON.stringify(store.getState().cart.items))
  } catch {
    // Ignore storage quota or private-mode errors
  }
})
