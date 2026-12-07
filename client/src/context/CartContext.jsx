import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('lnc_cart')) || [] } catch { return [] }
  })

  useEffect(() => localStorage.setItem('lnc_cart', JSON.stringify(items)), [items])

  const addItem = (deal, quantity=1) => {
    setItems(current => {
      const existing = current.find(item => item.id === deal.id)
      return existing
        ? current.map(item => item.id === deal.id ? { ...item, quantity:Math.min(item.quantity + quantity, item.quantityLimit ?? deal.quantity) } : item)
        : [...current, { ...deal, quantityLimit:deal.quantity, quantity:Math.min(quantity, deal.quantity) }]
    })
  }

  const updateQuantity = (id, quantity) => setItems(current => current
    .map(item => item.id === id ? { ...item, quantity:Math.max(1, Math.min(quantity, item.quantityLimit ?? item.quantity)) } : item)
  )
  const removeItem = (id) => setItems(current => current.filter(item => item.id !== id))
  const clearCart = () => setItems([])
  const itemCount = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items])
  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.discountedPrice * item.quantity, 0), [items])

  return <CartContext.Provider value={{ items, addItem, updateQuantity, removeItem, clearCart, itemCount, subtotal }}>{children}</CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
