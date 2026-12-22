import { useMemo, useState } from 'react'
import { Upload, CheckCircle, Clock } from 'lucide-react'
import DealCard from '../../components/DealCard'
import { apiRequest } from '../../api/client'
import { formatExpiryDateTime, toDateTimeLocalValue } from '../../utils/expiry'

function presetDate(minutesFromNow) {
  return toDateTimeLocalValue(new Date(Date.now() + minutesFromNow * 60 * 1000))
}

function tonightPreset(hour = 22, minute = 30) {
  const date = new Date()
  date.setHours(hour, minute, 0, 0)
  if (date <= new Date()) date.setDate(date.getDate() + 1)
  return toDateTimeLocalValue(date)
}

export default function AddLeftoverFood() {
  const [form, setForm] = useState(() => ({
    title: 'Assorted Bakery Surprise Bag',
    category: 'Bakery & Pastries',
    description: 'Fresh pastries and bread from today’s bake.',
    originalPrice: '600',
    discountedPrice: '250',
    quantity: '6',
    expiresAt: presetDate(120),
    imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80',
  }))
  const [saved, setSaved] = useState(false)
  const [apiError, setApiError] = useState('')
  const [errors, setErrors] = useState({})

  const set = (key, value) => {
    setForm((v) => ({ ...v, [key]: value }))
    setErrors((current) => ({ ...current, [key]: '' }))
    setSaved(false)
    setApiError('')
  }

  const originalPrice = Number(form.originalPrice)
  const discountedPrice = Number(form.discountedPrice)
  const quantity = Number(form.quantity)
  const discountPercent = originalPrice > 0 && discountedPrice > 0 && discountedPrice < originalPrice
    ? Math.round((1 - discountedPrice / originalPrice) * 100)
    : 0

  const previewIso = form.expiresAt && !Number.isNaN(new Date(form.expiresAt).getTime())
    ? new Date(form.expiresAt).toISOString()
    : null

  const preview = useMemo(() => ({
    ...form,
    id: 'preview',
    businessName: 'Sweet Crumbs Bakery',
    area: 'Gulberg',
    distance: '0.6 km',
    rating: 4.8,
    originalPrice: Number(form.originalPrice) || 0,
    discountedPrice: Number(form.discountedPrice) || 0,
    discountPercent,
    expiresAt: previewIso,
    pickupDeadline: previewIso ? formatExpiryDateTime(previewIso) : '',
    quantity: Number(form.quantity) || 0,
  }), [form, discountPercent, previewIso])

  const submit = async (e) => {
    e.preventDefault()
    const nextErrors = {}
    if (!form.title.trim()) nextErrors.title = 'Enter a listing title.'
    if (!Number.isFinite(originalPrice) || originalPrice <= 0) nextErrors.originalPrice = 'Original price must be greater than Rs. 0.'
    if (!Number.isFinite(discountedPrice) || discountedPrice <= 0) nextErrors.discountedPrice = 'Selling price must be greater than Rs. 0.'
    else if (Number.isFinite(originalPrice) && originalPrice > 0 && discountedPrice >= originalPrice) nextErrors.discountedPrice = 'Selling price must be less than the original price.'
    if (!Number.isFinite(quantity) || quantity < 1) nextErrors.quantity = 'Available quantity must be at least 1.'

    const expiryDate = form.expiresAt ? new Date(form.expiresAt) : null
    if (!expiryDate || Number.isNaN(expiryDate.getTime())) {
      nextErrors.expiresAt = 'Select a valid expiry date and time.'
    } else if (expiryDate <= new Date()) {
      nextErrors.expiresAt = 'Expiry date and time must be in the future.'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    setApiError('')
    try {
      const isoExpiry = expiryDate.toISOString()
      await apiRequest('/api/listings', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          expiresAt: isoExpiry,
          pickupDeadline: isoExpiry,
        }),
      })
      setSaved(true)
    } catch (error) {
      setApiError(error.message || 'Unable to publish this listing.')
    }
  }

  const fields = [
    ['title', 'Listing title', 'text'],
    ['originalPrice', 'Original price', 'number'],
    ['discountedPrice', 'Selling price', 'number'],
    ['quantity', 'Available quantity', 'number'],
  ]

  const presets = [
    ['+30 min', () => presetDate(30)],
    ['+1 hr', () => presetDate(60)],
    ['+2 hrs', () => presetDate(120)],
    ['+4 hrs', () => presetDate(240)],
    ['Tonight 10:30 PM', () => tonightPreset(22, 30)],
  ]

  return (
    <div className="p-5 md:p-8">
      <h1 className="font-headline text-[28px] font-bold">Add Leftover Food</h1>
      <p className="text-neutral-600">Create a listing customers can reserve before it expires.</p>
      {saved && <p className="mt-4 flex gap-2 items-center rounded-md bg-success-soft text-green-800 p-3"><CheckCircle size={18}/>Listing published successfully.</p>}
      {apiError && <p role="alert" className="mt-4 rounded-md bg-error-soft p-3 text-sm text-red-800">{apiError}</p>}
      <div className="mt-6 grid lg:grid-cols-[1fr_360px] gap-6">
        <form noValidate onSubmit={submit} className="rounded-lg bg-white border border-outline p-6">
          <div className="grid md:grid-cols-2 gap-4">
            {fields.map(([key, label, type]) => (
              <label key={key} className="text-sm font-semibold">{label}
                <input
                  type={type}
                  min={key === 'quantity' ? '1' : type === 'number' ? '0.01' : undefined}
                  step={key === 'quantity' ? '1' : type === 'number' ? '0.01' : undefined}
                  value={form[key]}
                  onChange={(e) => set(key, e.target.value)}
                  aria-invalid={Boolean(errors[key])}
                  aria-describedby={errors[key] ? `${key}-error` : undefined}
                  className={`mt-2 w-full rounded-md border px-4 py-3 ${errors[key] ? 'border-error' : 'border-outline'}`}
                />
                {errors[key] && <span id={`${key}-error`} className="mt-1 block text-sm text-error" role="alert">{errors[key]}</span>}
              </label>
            ))}
          </div>

          <div className="mt-4 rounded-md border border-outline-warm bg-warm-cream p-4">
            <label className="block text-sm font-semibold">
              <span className="inline-flex items-center gap-1.5"><Clock size={16} className="text-primary"/>Expiry date &amp; time</span>
              <input
                type="datetime-local"
                min={toDateTimeLocalValue(new Date())}
                value={form.expiresAt}
                onChange={(e) => set('expiresAt', e.target.value)}
                aria-invalid={Boolean(errors.expiresAt)}
                aria-describedby={errors.expiresAt ? 'expiresAt-error' : undefined}
                className={`mt-2 w-full rounded-md border bg-white px-4 py-3 ${errors.expiresAt ? 'border-error' : 'border-outline'}`}
              />
              {errors.expiresAt && <span id="expiresAt-error" className="mt-1 block text-sm text-error" role="alert">{errors.expiresAt}</span>}
            </label>
            <div className="mt-3 flex flex-wrap gap-2">
              {presets.map(([label, getValue]) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => set('expiresAt', getValue())}
                  className="rounded-full border border-outline bg-white px-3 py-1.5 text-xs font-semibold hover:border-primary hover:text-primary"
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-neutral-600">Once this time passes, the item is automatically deleted from the app.</p>
          </div>

          <label className="block mt-4 text-sm font-semibold">Category
            <select value={form.category} onChange={(e) => set('category', e.target.value)} className="mt-2 w-full rounded-md border border-outline px-4 py-3">
              <option>Bakery &amp; Pastries</option>
              <option>Sweets &amp; Mithai</option>
              <option>Meals &amp; Savoury</option>
              <option>Beverages</option>
              <option>Surprise Bag</option>
            </select>
          </label>
          <label className="block mt-4 text-sm font-semibold">Description
            <textarea value={form.description} onChange={(e) => set('description', e.target.value)} rows="4" className="mt-2 w-full rounded-md border border-outline px-4 py-3"/>
          </label>
          <label className="mt-4 flex items-center gap-3 rounded-md border border-dashed border-outline p-4 text-sm font-semibold">
            <Upload size={18}/>Upload listing image<input type="file" accept="image/*" className="hidden"/>
          </label>
          <button className="mt-6 w-full rounded-md bg-primary py-3 text-white font-semibold">Publish Listing</button>
        </form>
        <div>
          <h2 className="mb-3 font-headline font-bold">Live Preview</h2>
          <DealCard deal={preview}/>
        </div>
      </div>
    </div>
  )
}
