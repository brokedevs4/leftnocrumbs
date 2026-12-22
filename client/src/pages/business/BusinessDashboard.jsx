import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Leaf, Plus, ShoppingBag, Wallet } from 'lucide-react'
import StatusBadge from '../../components/StatusBadge'
import { useAuth } from '../../context/AuthContext'
import { mockDeals } from '../../mockData'
import { getMockOrders, subscribeToMockOrders } from '../../mockOrderStore'
import { apiRequest } from '../../api/client'
import { formatTimeRemaining, isDealExpired, useNow } from '../../utils/expiry'

export default function BusinessDashboard() {
  const [stats, setStats] = useState({ todayOrders: 8, revenue: 2896, mealsSaved: 42 })
  const [orders, setOrders] = useState([])
  const [listings, setListings] = useState([])
  const [apiError, setApiError] = useState('')
  const { user } = useAuth()
  const userKey = user?.id || user?._id || user?.email
  const now = useNow(10000)
  const activeListings = listings.filter((deal) => !isDealExpired(deal, now))

  useEffect(() => {
    let active = true
    let unsubscribe = () => {}
    setOrders([])
    setListings([])
    setStats({ todayOrders: 8, revenue: 2896, mealsSaved: 42 })
    setApiError('')
    apiRequest('/api/business/dashboard')
      .then((data) => {
        if (!active) return
        if (data) {
          setStats(data)
          setOrders(Array.isArray(data.recentOrders) ? data.recentOrders : [])
          setListings(Array.isArray(data.listings) ? data.listings : [])
          return
        }
        setOrders(getMockOrders())
        setListings(mockDeals)
        unsubscribe = subscribeToMockOrders(setOrders)
      })
      .catch((error) => {
        if (active) setApiError(error.message || 'Unable to load dashboard data.')
      })
    return () => {
      active = false
      unsubscribe()
    }
  }, [userKey])

  const cards = [
    ['Today’s Orders', stats.todayOrders, ShoppingBag, 'bg-primary-soft text-primary'],
    ['Recovered Revenue', `Rs. ${stats.revenue}`, Wallet, 'bg-yellow-soft text-yellow-800'],
    ['Meals Saved', stats.mealsSaved, Leaf, 'bg-success-soft text-green-800'],
  ]

  return (
    <div className="p-5 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-[28px] font-bold md:text-[34px]">Dashboard</h1>
          <p className="text-neutral-600">Welcome back! Here&apos;s what&apos;s happening with your shop today.</p>
        </div>
        <Link to="/business/listings/new" className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 font-semibold text-white"><Plus size={18}/>Add Leftover Food</Link>
      </div>
      {apiError && <p role="alert" className="mt-4 rounded-md bg-error-soft p-3 text-sm text-red-800">{apiError}</p>}
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {cards.map(([label, value, Icon, style]) => (
          <article key={label} className="rounded-lg border border-outline bg-white p-6">
            <div className={`grid h-11 w-11 place-items-center rounded-md ${style}`}><Icon/></div>
            <p className="mt-5 text-sm text-neutral-500">{label}</p>
            <p className="mt-1 font-headline text-3xl font-bold tabular-nums">{value}</p>
          </article>
        ))}
      </div>
      <section className="mt-8 rounded-lg border border-outline bg-white">
        <div className="flex justify-between border-b border-outline p-5">
          <h2 className="font-headline text-xl font-bold">Recent Orders</h2>
          <Link to="/business/orders" className="flex items-center gap-1 text-sm font-semibold text-primary">View all <ArrowRight size={15}/></Link>
        </div>
        <div className="divide-y divide-outline">
          {orders.slice(0, 5).map((order) => {
            const id = order.id || order._id
            return <Link key={id} to={`/business/orders/${id}`} className="flex flex-wrap items-center justify-between gap-3 p-5 hover:bg-warm-cream">
              <div><p className="font-semibold">{order.orderNumber}</p><p className="text-sm text-neutral-500">{order.title || order.items?.[0]?.title}</p></div>
              <div className="text-right"><p className="font-headline font-bold tabular-nums">Rs. {order.totalAmount}</p><StatusBadge status={order.status}/></div>
            </Link>
          })}
        </div>
      </section>
      <section className="mt-8 rounded-lg border border-outline bg-white">
        <div className="flex items-center justify-between border-b border-outline p-5">
          <div><h2 className="font-headline text-xl font-bold">Your Active Food Listings</h2><p className="mt-1 text-sm text-neutral-500">Deals customers can reserve right now.</p></div>
          <Link to="/business/listings" className="text-sm font-semibold text-primary">Manage listings</Link>
        </div>
        <div className="grid gap-4 p-5 md:grid-cols-2">
          {activeListings.map((deal) => {
            const expiryInfo = deal.expiresAt ? formatTimeRemaining(deal.expiresAt, now) : null
            return (
              <article key={deal.id} className="flex items-center gap-4 rounded-md border border-outline p-3">
                <img src={deal.imageUrl} alt={deal.title} className="h-16 w-16 rounded-md object-cover"/>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-semibold">{deal.title}</h3>
                  <p className="text-sm text-neutral-500">
                    {deal.quantity} left · Rs. {deal.discountedPrice}{expiryInfo ? ` · ${expiryInfo.label}` : ''}
                  </p>
                </div>
                <StatusBadge status="active"/>
              </article>
            )
          })}
          {activeListings.length === 0 && <p className="text-sm text-neutral-500">No active listings right now.</p>}
        </div>
      </section>
    </div>
  )
}
