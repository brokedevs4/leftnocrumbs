import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Banknote, CreditCard, MapPin, Store, Truck } from 'lucide-react'
import Navbar from '../../components/Navbar'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { addMockOrder } from '../../mockOrderStore'
import { apiRequest } from '../../api/client'

const paymentMethods = [
  ['jazzcash', 'JazzCash'],
  ['easypaisa', 'Easypaisa'],
  ['cash', 'Cash'],
]

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart()
  const { user } = useAuth()
  const [fulfilment, setFulfilment] = useState('pickup')
  const [payment, setPayment] = useState('cash')
  const [address, setAddress] = useState('Home · 42 Main Boulevard, Gulberg III')
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()
  const deliveryAvailable = items.length > 0 && items.every((item) => item.supportsDelivery === true)
  const deliveryFee = fulfilment === 'delivery' ? 150 : 0

  useEffect(() => {
    if (!deliveryAvailable && fulfilment === 'delivery') setFulfilment('pickup')
  }, [deliveryAvailable, fulfilment])

  const placeOrder = async () => {
    setError('')
    if (!items.length) {
      setError('Your cart is empty.')
      return
    }
    if (fulfilment === 'delivery' && !address.trim()) {
      setError('Enter a delivery address.')
      return
    }
    if (fulfilment === 'delivery' && !deliveryAvailable) {
      setError('Shop Delivery is not available for one or more shops in your cart. Choose pickup.')
      setFulfilment('pickup')
      return
    }

    setSubmitting(true)
    try {
      const response = await apiRequest('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: items.map((item) => ({ listingId: item.id, quantity: item.quantity })),
          fulfilmentType: fulfilment,
          deliveryAddress: { addressLine: address, area: 'Gulberg', city: 'Lahore' },
          paymentMethod: payment,
        }),
      })
      if (response) {
        const placedOrders = Array.isArray(response.orders)
          ? response.orders
          : response.order ? [response.order] : [response]
        placedOrders.forEach(addMockOrder)
      } else {
        const createdAt = new Date().toISOString()
        addMockOrder({
          id: `o${Date.now()}`,
          orderNumber: `LNC${String(Date.now()).slice(-4)}`,
          title: items.length === 1 ? items[0].title : `${items.length} rescued food items`,
          businessName: items[0].businessName,
          customerName: user?.name || 'Customer',
          status: 'Pending',
          totalAmount: subtotal + deliveryFee,
          fulfilmentType: fulfilment,
          paymentMethod: payment,
          createdAt,
          items: items.map((item) => ({
            title: item.title,
            quantity: item.quantity,
            unitPrice: item.discountedPrice,
          })),
          statusHistory: [{ status: 'Pending', timestamp: createdAt }],
        })
      }
      setDone(true)
      clearCart()
    } catch (requestError) {
      setError(requestError.message || 'Unable to place your order.')
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <div className="min-h-screen">
        <Navbar/>
        <main className="container-app py-20 text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-success-soft text-green-700"><CreditCard size={30}/></div>
          <h1 className="mt-5 font-headline text-[32px] font-bold">Order placed!</h1>
          <p className="mt-2 text-neutral-600">We have reserved your food and notified the business.</p>
          <button type="button" onClick={() => navigate('/orders')} className="mt-6 rounded-md bg-primary px-6 py-3 font-semibold text-white">View My Orders</button>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <Navbar/>
      <main className="bg-surface-muted">
        <div className="container-app py-8">
          <h1 className="font-headline text-[28px] font-bold md:text-[36px]">Checkout</h1>
          {error && <p role="alert" className="mt-4 rounded-md bg-error-soft p-3 text-red-800">{error}</p>}
          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
            <div className="space-y-6">
              <section className="rounded-lg border border-outline bg-white p-6">
                <h2 className="font-headline text-xl font-bold">How would you like to receive it?</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <button type="button" onClick={() => setFulfilment('pickup')} className={`rounded-lg border p-4 text-left ${fulfilment === 'pickup' ? 'border-primary bg-primary-soft' : 'border-outline'}`}>
                    <Store className="text-primary"/>
                    <b className="mt-2 block">Pickup</b>
                    <span className="text-sm text-neutral-500">Collect from the shop</span>
                  </button>
                  <button type="button" disabled={!deliveryAvailable} onClick={() => setFulfilment('delivery')} className={`rounded-lg border p-4 text-left disabled:cursor-not-allowed disabled:opacity-60 ${fulfilment === 'delivery' ? 'border-primary bg-primary-soft' : 'border-outline'}`}>
                    <Truck className="text-primary"/>
                    <b className="mt-2 block">Shop Delivery</b>
                    <span className="text-sm text-neutral-500">{deliveryAvailable ? 'Rs. 150 delivery fee' : items.length ? 'Pickup only for this shop' : 'Add items to your cart first'}</span>
                  </button>
                </div>
                {fulfilment === 'delivery' && <label className="mt-5 block text-sm font-semibold">Delivery address
                  <div className="relative mt-2">
                    <MapPin className="absolute left-3 top-3 text-primary" size={18}/>
                    <input value={address} onChange={(event) => setAddress(event.target.value)} className="w-full rounded-md border border-outline py-3 pl-10 pr-3"/>
                  </div>
                </label>}
              </section>
              <section className="rounded-lg border border-outline bg-white p-6">
                <h2 className="font-headline text-xl font-bold">Payment method</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {paymentMethods.map(([value, label]) => (
                    <button key={value} type="button" onClick={() => setPayment(value)} className={`flex items-center gap-2 rounded-md border p-4 ${payment === value ? 'border-primary bg-primary-soft' : 'border-outline'}`}>
                      {value === 'cash' ? <Banknote size={18}/> : <CreditCard size={18}/>}
                      <b>{label}</b>
                    </button>
                  ))}
                </div>
              </section>
            </div>
            <aside className="h-fit rounded-lg border border-outline bg-white p-6">
              <h2 className="font-headline text-xl font-bold">Payment summary</h2>
              <div className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between"><span>Subtotal</span><b className="tabular-nums">Rs. {subtotal}</b></div>
                <div className="flex justify-between"><span>Delivery</span><b className="tabular-nums">Rs. {deliveryFee}</b></div>
                <div className="flex justify-between border-t border-outline pt-3"><b>Total</b><b className="text-primary tabular-nums">Rs. {subtotal + deliveryFee}</b></div>
              </div>
              <button type="button" onClick={placeOrder} disabled={submitting} className="mt-6 w-full rounded-md bg-primary py-3 font-semibold text-white disabled:opacity-60">{submitting ? 'Placing order...' : 'Place Order'}</button>
            </aside>
          </div>
        </div>
      </main>
    </div>
  )
}
