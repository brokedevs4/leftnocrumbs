import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Star } from 'lucide-react'
import Navbar from '../../components/Navbar'
import OrderTimeline from '../../components/OrderTimeline'
import RatingModal from '../../components/RatingModal'
import StatusBadge from '../../components/StatusBadge'
import { getMockOrders, saveMockOrders, subscribeToMockOrders } from '../../mockOrderStore'
import { apiRequest } from '../../api/client'

const isMongoId = (value) => /^[a-f\d]{24}$/i.test(String(value))

export default function CustomerOrderDetails() {
  const { id } = useParams()
  const [order, setOrder] = useState(() => getMockOrders().find((item) => (item.id || item._id) === id) || null)
  const [ratingOpen, setRatingOpen] = useState(false)
  const [rating, setRating] = useState(null)
  const [apiError, setApiError] = useState('')

  useEffect(() => {
    let active = true
    const unsubscribe = subscribeToMockOrders((orders) => {
      const localOrder = orders.find((item) => (item.id || item._id) === id)
      if (localOrder) setOrder(localOrder)
    })
    if (isMongoId(id)) {
      apiRequest(`/api/orders/${id}`)
        .then((data) => {
          if (!active || !data) return
          setOrder(data)
          if (data.rating?.score) setRating(data.rating)
        })
        .catch((error) => { if (active) setApiError(error.message || 'Unable to load this order.') })
    }
    return () => {
      active = false
      unsubscribe()
    }
  }, [id])

  const cancel = async () => {
    const orderId = order.id || order._id
    setApiError('')
    let response = null
    if (isMongoId(orderId)) {
      try {
        response = await apiRequest(`/api/orders/${orderId}/cancel`, { method: 'PATCH' })
      } catch (error) {
        setApiError(error.message || 'Unable to cancel this order.')
        return
      }
    }
    const updated = response || {
      ...order,
      status: 'Cancelled',
      statusHistory: [...(order.statusHistory || []), { status: 'Cancelled', timestamp: new Date().toISOString() }],
    }
    const currentOrders = getMockOrders()
    const hasOrder = currentOrders.some((item) => (item.id || item._id) === orderId)
    saveMockOrders(hasOrder
      ? currentOrders.map((item) => (item.id || item._id) === orderId ? updated : item)
      : [updated, ...currentOrders])
    setOrder(updated)
  }

  const submitRating = async (value) => {
    const orderId = order.id || order._id
    setApiError('')
    if (isMongoId(orderId)) {
      try {
        await apiRequest(`/api/orders/${orderId}/rating`, {
          method: 'POST',
          body: JSON.stringify(value),
        })
      } catch (error) {
        setApiError(error.message || 'Unable to submit this rating.')
        return
      }
    }
    setRating(value)
    setRatingOpen(false)
  }

  if (!order) return <div className="min-h-screen"><Navbar/><main className="container-app py-12">{apiError&&<p role="alert" className="mb-3 text-error">{apiError}</p>}<p>Order not found.</p><Link to="/orders" className="mt-3 inline-block text-primary">Back to orders</Link></main></div>

  const completed = ['Completed', 'Delivered'].includes(order.status)
  return (
    <div className="min-h-screen">
      <Navbar/>
      <main className="bg-surface-muted">
        <div className="container-app py-8">
          {apiError && <p role="alert" className="mb-4 rounded-md bg-error-soft p-3 text-sm text-red-800">{apiError}</p>}
          <Link to="/orders" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowLeft size={16}/>Back to orders</Link>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <div><p className="text-sm text-neutral-500">Order {order.orderNumber}</p><h1 className="font-headline text-[28px] font-bold">{order.title || order.items?.[0]?.title}</h1></div>
            <StatusBadge status={order.status}/>
          </div>
          <section className="mt-6 rounded-lg border border-outline bg-white p-6">
            <h2 className="font-headline text-xl font-bold">Order status</h2>
            <div className="mt-6"><OrderTimeline status={order.status} fulfilmentType={order.fulfilmentType}/></div>
          </section>
          <section className="mt-6 rounded-lg border border-outline bg-white p-6">
            <h2 className="font-headline text-xl font-bold">{order.fulfilmentType === 'pickup' ? 'Pickup details' : 'Delivery details'}</h2>
            <p className="mt-3 text-neutral-600">{order.businessName}</p>
            <p className="text-sm text-neutral-500">{order.fulfilmentType === 'pickup' ? 'Collect at the shop' : 'Shop delivery selected'}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              {['Pending', 'Accepted'].includes(order.status) && <button type="button" onClick={cancel} className="rounded-md border border-error px-5 py-3 font-semibold text-error">Cancel Order</button>}
              {completed && !rating && <button type="button" onClick={() => setRatingOpen(true)} className="flex items-center gap-2 rounded-md bg-primary px-5 py-3 font-semibold text-white"><Star size={18}/>Rate this order</button>}
              {rating && <p className="flex items-center gap-2 text-green-700"><Star className="fill-warning text-warning" size={18}/>Rated {rating.score}/5</p>}
            </div>
          </section>
        </div>
      </main>
      <RatingModal open={ratingOpen} onClose={() => setRatingOpen(false)} onSubmit={submitRating}/>
    </div>
  )
}
