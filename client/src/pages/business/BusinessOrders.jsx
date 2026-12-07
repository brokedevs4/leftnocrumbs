import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import StatusBadge from '../../components/StatusBadge'
import { useAuth } from '../../context/AuthContext'
import { getMockOrders, saveMockOrders, subscribeToMockOrders } from '../../mockOrderStore'
import { apiRequest } from '../../api/client'

const isMongoId = (id) => /^[a-f\d]{24}$/i.test(String(id))

const filters = [
  ['All', 'All'],
  ['Pending', 'Pending'],
  ['In Progress', 'Accepted/Preparing'],
  ['Ready', 'Ready/Out for Delivery'],
  ['Completed', 'Completed'],
]

function matchesFilter(order, filter) {
  if (filter === 'All') return true
  if (filter === 'Pending') return order.status === 'Pending'
  if (filter === 'In Progress') return ['Accepted', 'Preparing'].includes(order.status)
  if (filter === 'Ready') return ['Ready', 'Out for Delivery'].includes(order.status)
  return ['Completed', 'Delivered'].includes(order.status)
}

export default function BusinessOrders() {
  const [orders, setOrders] = useState([])
  const [filter, setFilter] = useState('All')
  const [rejecting, setRejecting] = useState(null)
  const [reason, setReason] = useState('')
  const [apiError, setApiError] = useState('')
  const { user } = useAuth()
  const userKey = user?.id || user?._id || user?.email

  useEffect(() => {
    let active = true
    let unsubscribe = () => {}
    setOrders([])
    setApiError('')
    apiRequest('/api/orders/business')
      .then((data) => {
        if (!active) return
        if (Array.isArray(data)) {
          setOrders(data)
          return
        }
        setOrders(getMockOrders())
        unsubscribe = subscribeToMockOrders(setOrders)
      })
      .catch((error) => {
        if (active) setApiError(error.message || 'Unable to load orders.')
      })
    return () => {
      active = false
      unsubscribe()
    }
  }, [userKey])

  const visibleOrders = useMemo(() => orders.filter((order) => matchesFilter(order, filter)), [orders, filter])
  const updateStatus = async (order, status, rejectionReason = '') => {
    const id = order.id || order._id
    setApiError('')
    let liveUpdatedOrder = null
    if (isMongoId(id)) {
      try {
        liveUpdatedOrder = await apiRequest(`/api/orders/${id}/status`, {
          method: 'PATCH',
          body: JSON.stringify({ status, rejectionReason }),
        })
      } catch (error) {
        setApiError(error.message || 'Unable to update this order.')
        return false
      }
    }
    const updatedOrder = liveUpdatedOrder || {
      ...order,
      status,
      rejectionReason,
      statusHistory: [...(order.statusHistory || []), { status, timestamp: new Date().toISOString() }],
    }
    if (liveUpdatedOrder) {
      setOrders((currentOrders) => currentOrders.some((item) => (item.id || item._id) === id)
        ? currentOrders.map((item) => (item.id || item._id) === id ? updatedOrder : item)
        : [updatedOrder, ...currentOrders])
      return true
    }
    const currentOrders = getMockOrders()
    const hasOrder = currentOrders.some((item) => (item.id || item._id) === id)
    saveMockOrders(hasOrder
      ? currentOrders.map((item) => (item.id || item._id) === id ? updatedOrder : item)
      : [updatedOrder, ...currentOrders])
    return true
  }

  const rejectOrder = async (event) => {
    event.preventDefault()
    if (!reason.trim()) return
    const updated = await updateStatus(rejecting, 'Rejected', reason.trim())
    if (!updated) return
    setRejecting(null)
    setReason('')
  }

  return (
    <div className="p-5 md:p-8">
      <h1 className="font-headline text-[28px] font-bold">Orders</h1>
      <p className="text-neutral-600">Accept, reject, and prepare incoming orders.</p>
      {apiError && <p role="alert" className="mt-4 rounded-md bg-error-soft p-3 text-sm text-red-800">{apiError}</p>}
      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Filter orders">
        {filters.map(([key, label]) => (
          <button key={key} type="button" role="tab" aria-selected={filter === key} onClick={() => setFilter(key)} className={`rounded-full border px-4 py-2 text-sm font-semibold ${filter === key ? 'border-primary bg-primary text-white' : 'border-outline bg-white'}`}>{label}</button>
        ))}
      </div>
      <div className="mt-6 grid gap-4">
        {visibleOrders.map((order) => {
          const id = order.id || order._id
          return (
            <article key={id} className="rounded-lg border border-outline bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-neutral-500">{order.orderNumber} · {order.fulfilmentType}</p>
                  <h2 className="mt-1 font-headline font-bold">{order.customerName || 'Customer'}</h2>
                  <p className="text-sm text-neutral-500">{order.title || order.items?.[0]?.title}</p>
                </div>
                <StatusBadge status={order.status}/>
              </div>
              {order.rejectionReason && <p className="mt-3 text-sm text-error">Reason: {order.rejectionReason}</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to={`/business/orders/${id}`} className="rounded-md border border-outline px-4 py-2 text-sm font-semibold">View Details</Link>
                {order.status === 'Pending' && <>
                  <button type="button" onClick={() => updateStatus(order, 'Accepted')} className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white">Accept</button>
                  <button type="button" onClick={() => setRejecting(order)} className="rounded-md border border-error px-4 py-2 text-sm font-semibold text-error">Reject</button>
                </>}
              </div>
            </article>
          )
        })}
        {visibleOrders.length === 0 && <p className="rounded-lg border border-outline bg-white p-8 text-center text-neutral-600">No orders in this status yet.</p>}
      </div>

      {rejecting && <div className="fixed inset-0 z-[70] grid place-items-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-labelledby="reject-order-title">
        <form onSubmit={rejectOrder} className="w-full max-w-md rounded-lg bg-white p-6">
          <h2 id="reject-order-title" className="font-headline text-xl font-bold">Reject order {rejecting.orderNumber}?</h2>
          <label className="mt-4 block text-sm font-semibold">Reason for rejection
            <textarea required value={reason} onChange={(event) => setReason(event.target.value)} rows="3" className="mt-2 w-full rounded-md border border-outline p-3" placeholder="Let the customer know why this order cannot be fulfilled."/>
          </label>
          <div className="mt-5 flex justify-end gap-3">
            <button type="button" onClick={() => { setRejecting(null); setReason('') }} className="rounded-md border border-outline px-4 py-2 font-semibold">Cancel</button>
            <button className="rounded-md bg-error px-4 py-2 font-semibold text-white">Reject Order</button>
          </div>
        </form>
      </div>}
    </div>
  )
}
