import { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  addItem as addItemAction,
  clearCart as clearCartAction,
  pruneExpiredItems as pruneExpiredItemsAction,
  removeItem as removeItemAction,
  selectCartItemCount,
  selectCartItems,
  selectCartSubtotal,
  updateQuantity as updateQuantityAction,
} from '../store/cartSlice'

export function CartProvider({ children }) {
  return children
}

export function useCart() {
  const dispatch = useDispatch()
  const items = useSelector(selectCartItems)
  const itemCount = useSelector(selectCartItemCount)
  const subtotal = useSelector(selectCartSubtotal)

  const addItem = useCallback((deal, quantity = 1) => {
    dispatch(addItemAction({ deal, quantity }))
  }, [dispatch])

  const updateQuantity = useCallback((id, quantity) => {
    dispatch(updateQuantityAction({ id, quantity }))
  }, [dispatch])

  const removeItem = useCallback((id) => {
    dispatch(removeItemAction(id))
  }, [dispatch])

  const clearCart = useCallback(() => {
    dispatch(clearCartAction())
  }, [dispatch])

  const pruneExpiredItems = useCallback(() => {
    dispatch(pruneExpiredItemsAction())
  }, [dispatch])

  return { items, addItem, updateQuantity, removeItem, clearCart, pruneExpiredItems, itemCount, subtotal }
}
