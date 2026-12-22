import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Elements } from '@stripe/react-stripe-js'
import { loadStripe } from '@stripe/stripe-js'
import { Banknote, CreditCard, MapPin, Store, Truck } from 'lucide-react'
import Navbar from '../../components/Navbar'
import StripePaymentForm from '../../components/StripePaymentForm'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { addMockOrder } from '../../mockOrderStore'
import { apiRequest } from '../../api/client'
import { orderConfirmationApi, paymentApi } from '../../api/endpoints'
import { isDealExpired } from '../../utils/expiry'

const paymentMethods = [
  ['jazzcash', 'JazzCash'],
  ['easypaisa', 'Easypaisa'],
  ['cash', 'Cash'],
  ['stripe', 'Card (Stripe)'],
]

const stripeKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY || ''
const isStripeKeyConfigured = Boolean(
  stripeKey
  && stripeKey.startsWith('pk_')
  && !stripeKey.includes('your_stripe_public_key'),
)
const stripePromise = isStripeKeyConfigured ? loadStripe(stripeKey) : null

export default function Checkout() {
  const { items, subtotal, clearCart, pruneExpiredItems } = useCart()
  const { user } = useAuth()
  const [fulfilment, setFulfilment] = useState('pickup')
  const [payment, setPayment] = useState('cash')
  const [address, setAddress] = useState('Home · 42 Main Boulevard, Gulberg III')
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [clientSecret, setClientSecret] = useState('')
  const [stripeLoading, setStripeLoading] = useState(false)
  const [stripeError, setStripeError] = useState('')
  const [emailNotice, setEmailNotice] = useState('')
  const navigate = useNavigate()
  const deliveryAvailable = items.length > 0 && items.every((item) => item.supportsDelivery === true)
  const deliveryFee = fulfilment === 'delivery' ? 150 : 0
  const totalAmount = subtotal + deliveryFee

  useEffect(() => {
    const checkExpired = () => {
      if (items.some((item) => isDealExpired(item))) {
        setError('One or more expired deals were automatically removed from your cart.')
        pruneExpiredItems()
      }
    }
    checkExpired()
    const timer = setInterval(checkExpired, 15000)
    return () => clearInterval(timer)
  }, [items, pruneExpiredItems])

  useEffect(() => {
    if (!deliveryAvailable && fulfilment === 'delivery') setFulfilment('pickup')
  }, [deliveryAvailable, fulfilment])

  useEffect(() => {
    if (payment !== 'stripe' || !items.length || !stripePromise) {
      setClientSecret('')
      setStripeError('')
      setStripeLoading(false)
      return undefined
    }

    let active = true
    setStripeLoading(true)
    setStripeError('')
    setClientSecret('')

    paymentApi.createPaymentIntent({
      cartItems: items,
      fulfilmentType: fulfilment,
      deliveryFee,
    })
      .then((data) => {
        if (!active) return
        if (!data?.clientSecret) {
          setStripeError('Unable to initialize card payment.')
          return
        }
        setClientSecret(data.clientSecret)
      })
      .catch((requestError) => {
        if (!active) return
        setStripeError(requestError.message || 'Stripe payment is currently unavailable.')
      })
      .finally(() => {
        if (active) setStripeLoading(false)
      })

    return () => {
      active = false
    }
  }, [payment, items, fulfilment, deliveryFee])

  const finalizeOrder = async (stripePaymentIntentId = null) => {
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

    const orderSnapshot = [...items]
    setSubmitting(true)
    try {
      const response = await apiRequest('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: orderSnapshot.map((item) => ({ listingId: item.id, quantity: item.quantity })),
          fulfilmentType: fulfilment,
          deliveryAddress: { addressLine: address, area: 'Gulberg', city: 'Lahore' },
          paymentMethod: payment,
          ...(stripePaymentIntentId ? { stripePaymentIntentId } : {}),
        }),
      })

      let firstOrder = null
      if (response) {
        const placedOrders = Array.isArray(response.orders)
          ? response.orders
          : response.order ? [response.order] : [response]
        placedOrders.forEach(addMockOrder)
        firstOrder = placedOrders[0] || null
      } else {
        if (payment === 'stripe') {
          throw new Error('Unable to reach the server to save your Stripe order.')
        }
        const createdAt = new Date().toISOString()
        firstOrder = {
          id: `o${Date.now()}`,
          orderNumber: `LNC${String(Date.now()).slice(-4)}`,
          title: orderSnapshot.length === 1 ? orderSnapshot[0].title : `${orderSnapshot.length} rescued food items`,
          businessName: orderSnapshot[0].businessName,
          customerName: user?.name || 'Customer',
          status: 'Pending',
          totalAmount,
          fulfilmentType: fulfilment,
          paymentMethod: payment,
          createdAt,
          items: orderSnapshot.map((item) => ({
            title: item.title,
            quantity: item.quantity,
            unitPrice: item.discountedPrice,
          })),
          statusHistory: [{ status: 'Pending', timestamp: createdAt }],
        }
        addMockOrder(firstOrder)
      }

      if (user?.email) {
        try {
          await orderConfirmationApi.confirm({
            name: user?.name || 'Customer',
            email: user.email,
            cartItems: orderSnapshot,
            total: totalAmount,
            orderNumber: firstOrder?.orderNumber,
            deliveryFee,
            fulfilmentType: fulfilment,
            paymentMethod: payment,
          })
          setEmailNotice(`A confirmation email has been sent to ${user.email}.`)
        } catch (emailErr) {
          setEmailNotice(`Order saved, but confirmation email could not be sent (${emailErr.message || 'email not configured'}).`)
        }
      } else {
        setEmailNotice('')
      }

      setDone(true)
      clearCart()
    } catch (requestError) {
      setError(requestError.message || 'Unable to place your order.')
    } finally {
      setSubmitting(false)
    }
  }

  const placeOrder = () => finalizeOrder(null)

  if (done) {
    return (
      <div className="min-h-screen">
        <Navbar/>
        <main className="container-app py-20 text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-success-soft text-green-700"><CreditCard size={30}/></div>
          <h1 className="mt-5 font-headline text-[32px] font-bold">Order placed!</h1>
          <p className="mt-2 text-neutral-600">We have reserved your food and notified the business.</p>
          {emailNotice && <p className="mt-3 text-sm text-neutral-600">{emailNotice}</p>}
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
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {paymentMethods.map(([value, label]) => (
                    <button key={value} type="button" onClick={() => { setPayment(value); setError(''); setStripeError('') }} className={`flex items-center gap-2 rounded-md border p-4 ${payment === value ? 'border-primary bg-primary-soft' : 'border-outline'}`}>
                      {value === 'cash' ? <Banknote size={18}/> : <CreditCard size={18}/>}
                      <b>{label}</b>
                    </button>
                  ))}
                </div>

                {payment === 'stripe' && (
                  <div className="mt-5">
                    {!stripePromise && (
                      <p role="alert" className="rounded-md bg-error-soft p-3 text-sm text-red-800">
                        Stripe is not configured. Add a valid <code>VITE_STRIPE_PUBLIC_KEY</code> in <code>client/.env</code> and restart the dev server.
                      </p>
                    )}
                    {stripePromise && stripeLoading && (
                      <p className="rounded-md bg-surface-muted p-4 text-sm text-neutral-600">Initializing secure Stripe checkout...</p>
                    )}
                    {stripePromise && stripeError && (
                      <p role="alert" className="mb-3 rounded-md bg-error-soft p-3 text-sm text-red-800">{stripeError}</p>
                    )}
                    {stripePromise && !stripeLoading && clientSecret && (
                      <Elements
                        stripe={stripePromise}
                        options={{
                          clientSecret,
                          appearance: {
                            theme: 'stripe',
                            variables: { colorPrimary: '#C2410C' },
                          },
                        }}
                      >
                        <StripePaymentForm
                          totalAmount={totalAmount}
                          submitting={submitting}
                          onError={(message) => setStripeError(message)}
                          onPaymentSuccess={(paymentIntent) => finalizeOrder(paymentIntent.id)}
                        />
                      </Elements>
                    )}
                  </div>
                )}
              </section>
            </div>
            <aside className="h-fit rounded-lg border border-outline bg-white p-6">
              <h2 className="font-headline text-xl font-bold">Payment summary</h2>
              <div className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between"><span>Subtotal</span><b className="tabular-nums">Rs. {subtotal}</b></div>
                <div className="flex justify-between"><span>Delivery</span><b className="tabular-nums">Rs. {deliveryFee}</b></div>
                <div className="flex justify-between border-t border-outline pt-3"><b>Total</b><b className="text-primary tabular-nums">Rs. {totalAmount}</b></div>
              </div>
              {payment === 'stripe' ? (
                <p className="mt-6 rounded-md bg-surface-muted p-3 text-center text-sm text-neutral-600">
                  Complete card payment on the left to place your order.
                </p>
              ) : (
                <button type="button" onClick={placeOrder} disabled={submitting} className="mt-6 w-full rounded-md bg-primary py-3 font-semibold text-white disabled:opacity-60">{submitting ? 'Placing order...' : 'Place Order'}</button>
              )}
            </aside>
          </div>
        </div>
      </main>
    </div>
  )
}
