import { useState } from 'react'
import { PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js'

export default function StripePaymentForm({ totalAmount, submitting, onPaymentSuccess, onError }) {
  const stripe = useStripe()
  const elements = useElements()
  const [confirming, setConfirming] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!stripe || !elements) {
      onError?.('Stripe payment form is still loading. Please wait a moment.')
      return
    }

    setConfirming(true)
    onError?.('')
    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        redirect: 'if_required',
      })

      if (error) {
        onError?.(error.message || 'Payment failed. Please check your card details.')
        return
      }

      if (paymentIntent?.status === 'succeeded') {
        await onPaymentSuccess?.(paymentIntent)
      } else {
        onError?.(`Payment status is "${paymentIntent?.status || 'incomplete'}". Please try again.`)
      }
    } catch (err) {
      onError?.(err?.message || 'Unable to confirm card payment.')
    } finally {
      setConfirming(false)
    }
  }

  const busy = confirming || submitting

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-4">
      <div className="rounded-md border border-outline bg-surface-muted p-4">
        <PaymentElement />
      </div>
      <button
        type="submit"
        disabled={!stripe || !elements || busy}
        className="w-full rounded-md bg-primary py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? 'Processing payment...' : `Pay Rs. ${totalAmount} & Place Order`}
      </button>
    </form>
  )
}
