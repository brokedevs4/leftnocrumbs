import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import StatusBadge from '../../components/StatusBadge'
import { useAuth } from '../../context/AuthContext'
import { getMockOrders, subscribeToMockOrders } from '../../mockOrderStore'
import { apiRequest } from '../../api/client'

export default function MyOrders(){
  const [filter,setFilter]=useState('active');const [orders,setOrders]=useState([])
  const [apiError,setApiError]=useState('')
  const { user } = useAuth()
  const userKey = user?.id || user?._id || user?.email
  useEffect(() => {
    let active = true
    let unsubscribe = () => {}
    setOrders([])
    setApiError('')
    apiRequest('/api/orders/customer')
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
        if (active) setApiError(error.message || 'Unable to load your orders.')
      })
    return () => {
      active = false
      unsubscribe()
    }
  }, [userKey])
  const displayed=orders.filter(o=>filter==='active'? !['Completed','Delivered','Rejected','Cancelled'].includes(o.status):['Completed','Delivered','Rejected','Cancelled'].includes(o.status))
  return <div className="min-h-screen"><Navbar/><main className="bg-surface-muted min-h-[calc(100vh-76px)]"><div className="container-app py-8"><h1 className="font-headline text-[28px] md:text-[36px] font-bold">My Orders</h1>{apiError&&<p role="alert" className="mt-4 rounded-md bg-error-soft p-3 text-sm text-red-800">{apiError}</p>}<div className="mt-5 flex gap-2"><button onClick={()=>setFilter('active')} className={`px-4 py-2 rounded-full border ${filter==='active'?'bg-primary text-white border-primary':'bg-white border-outline'}`}>Active</button><button onClick={()=>setFilter('past')} className={`px-4 py-2 rounded-full border ${filter==='past'?'bg-primary text-white border-primary':'bg-white border-outline'}`}>Past</button></div><div className="mt-6 grid gap-4">{displayed.map(order=><Link key={order.id||order._id} to={`/orders/${order.id||order._id}`} className="rounded-lg bg-white border border-outline p-5 flex flex-wrap items-center justify-between gap-4 hover:border-primary"><div><p className="text-sm text-neutral-500">{order.orderNumber} · {order.fulfilmentType}</p><h2 className="mt-1 font-headline text-lg font-bold">{order.title||order.items?.[0]?.title}</h2><p className="text-sm text-neutral-500">{order.businessName}</p></div><div className="text-right"><StatusBadge status={order.status}/><p className="mt-2 font-headline font-bold tabular-nums">Rs. {order.totalAmount}</p></div></Link>)}</div>{displayed.length===0&&<p className="mt-6 rounded-lg border border-outline bg-white p-8 text-center text-neutral-600">No orders to show.</p>}</div></main></div>
}
