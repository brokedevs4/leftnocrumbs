import { mockOrders as seedOrders } from './mockData'

const STORAGE_KEY = 'lnc_mock_orders'
const UPDATED_EVENT = 'lnc:mock-orders-updated'

function seedMockOrders() {
  return seedOrders.map((order) => ({
    ...order,
    customerName: order.customerName || (order.id === 'o2' ? 'Hamza Ali' : 'Ayesha Khan'),
  }))
}

export function getMockOrders() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (!Array.isArray(stored)) return seedMockOrders()
    const storedById = new Map(stored.map((order) => [order.id || order._id, order]))
    const seededIds = new Set()
    const merged = seedMockOrders().map((seed) => {
      seededIds.add(seed.id)
      return { ...seed, ...storedById.get(seed.id) }
    })
    return [...merged, ...stored.filter((order) => !seededIds.has(order.id || order._id))]
  } catch {
    return seedMockOrders()
  }
}

export function clearMockOrders() {
  localStorage.removeItem(STORAGE_KEY)
  window.dispatchEvent(new CustomEvent(UPDATED_EVENT, { detail: { orders: [] } }))
}

export function saveMockOrders(orders) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders))
  window.dispatchEvent(new Event(UPDATED_EVENT))
}

export function addMockOrder(order) {
  const orders = [order, ...getMockOrders()]
  saveMockOrders(orders)
  return orders
}

export function updateMockOrder(orderId, changes) {
  const orders = getMockOrders().map((order) =>
    order.id === orderId ? { ...order, ...changes } : order,
  )
  saveMockOrders(orders)
  return orders.find((order) => order.id === orderId)
}

export function subscribeToMockOrders(onChange) {
  const handleChange = (event) => {
    if (Array.isArray(event.detail?.orders)) {
      onChange(event.detail.orders)
      return
    }
    onChange(getMockOrders())
  }
  window.addEventListener(UPDATED_EVENT, handleChange)
  window.addEventListener('storage', handleChange)
  return () => {
    window.removeEventListener(UPDATED_EVENT, handleChange)
    window.removeEventListener('storage', handleChange)
  }
}
