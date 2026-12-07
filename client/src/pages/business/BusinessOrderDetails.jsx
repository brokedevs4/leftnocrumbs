import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import OrderTimeline from '../../components/OrderTimeline'
import StatusBadge from '../../components/StatusBadge'
import { getMockOrders, saveMockOrders, subscribeToMockOrders } from '../../mockOrderStore'
import { apiRequest } from '../../api/client'

const isMongoId = (id) => /^[a-f\d]{24}$/i.test(String(id))

export default function BusinessOrderDetails() {
  const { id } = useParams()
  const [order, setOrder] = useState(() => getMockOrders().find((item) => (item.id || item._id) === id) || null)
  const [apiError, setApiError] = useState('')

  useEffect(() => {
    let active = true
    const unsubscribe = subscribeToMockOrders((orders) => {
      const localOrder = orders.find((item) => (item.id || item._id) === id)
      if (localOrder) setOrder(localOrder)
    })
    if (isMongoId(id)) {
      apiRequest(`/api/orders/${id}`)
        .then((data) => { if (active && data) setOrder(data) })
        .catch((error) => { if (active) setApiError(error.message || 'Unable to load this order.') })
    }
    return () => {
      active = false
      unsubscribe()
    }
  }, [id])

  const nextStatus = order?.fulfilmentType === 'delivery'
    ? { Pending: 'Accepted', Accepted: 'Preparing', Preparing: 'Out for Delivery', 'Out for Delivery': 'Delivered' }
    : { Pending: 'Accepted', Accepted: 'Preparing', Preparing: 'Ready', Ready: 'Completed' }

  const advance = async () => {
    const status = nextStatus[order.status]
    if (!status) return
    const orderId = order.id || order._id
    setApiError('')
    let response = null
    if (isMongoId(orderId)) {
      try {
        response = await apiRequest(`/api/orders/${orderId}/status`, {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        })
      } catch (error) {
        setApiError(error.message || 'Unable to update this order.')
        return
      }
    }
    const updated = response || {
      ...order,
      status,
      statusHistory: [...(order.statusHistory || []), { status, timestamp: new Date().toISOString() }],
    }
    const currentOrders = getMockOrders()
    const hasOrder = currentOrders.some((item) => (item.id || item._id) === orderId)
    saveMockOrders(hasOrder
      ? currentOrders.map((item) => (item.id || item._id) === orderId ? updated : item)
      : [updated, ...currentOrders])
    setOrder(updated)
  }

  if (!order) return <div className="p-8">{apiError&&<p role="alert" className="mb-3 text-error">{apiError}</p>}<p>Order not found.</p><Link to="/business/orders" className="mt-4 inline-block text-primary">Back to Orders</Link></div>

  return (
    <div className="p-5 md:p-8">
      {apiError && <p role="alert" className="mb-4 rounded-md bg-error-soft p-3 text-sm text-red-800">{apiError}</p>}
      <Link to="/business/orders" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowLeft size={16}/>Back to Orders</Link>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-neutral-500">Order {order.orderNumber}</p>
          <h1 className="font-headline text-[28px] font-bold">{order.customerName || 'Customer'}</h1>
        </div>
        <StatusBadge status={order.status}/>
      </div>
      <section className="mt-6 rounded-lg border border-outline bg-white p-6">
        <h2 className="font-headline text-xl font-bold">Order progress</h2>
        <div className="mt-6"><OrderTimeline status={order.status} fulfilmentType={order.fulfilmentType}/></div>
        {nextStatus[order.status] && <div className="mt-6 flex justify-end"><button type="button" onClick={advance} className="rounded-md bg-primary px-5 py-3 font-semibold text-white">Mark {nextStatus[order.status]}</button></div>}
      </section>
      <section className="mt-6 rounded-lg border border-outline bg-white p-6">
        <h2 className="font-headline text-xl font-bold">Items</h2>
        {(order.items || []).map((item, index) => <div key={`${item.title}-${index}`} className="mt-4 flex justify-between"><span>{item.quantity} × {item.title}</span><b className="tabular-nums">Rs. {item.unitPrice * item.quantity}</b></div>)}
      </section>
    </div>
  )
}
