import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Edit3, Pause, Play, Plus, Trash2, X } from 'lucide-react'
import { mockDeals } from '../../mockData'
import StatusBadge from '../../components/StatusBadge'
import { apiRequest } from '../../api/client'
import { formatExpiryDateTime, formatTimeRemaining, isDealExpired, toDateTimeLocalValue, useNow } from '../../utils/expiry'

const isMongoId = (id) => /^[a-f\d]{24}$/i.test(String(id))

export default function MyFoodListings() {
  const [listings, setListings] = useState(mockDeals.map((deal) => ({ ...deal, status: 'active' })))
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [editForm, setEditForm] = useState({ title: '', originalPrice: '', discountedPrice: '', quantity: '', expiresAt: '' })
  const [editErrors, setEditErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const now = useNow(10000)

  useEffect(() => {
    apiRequest('/api/listings/mine')
      .then((data) => {
        if (Array.isArray(data)) setListings(data)
      })
      .catch((error) => setApiError(error.message || 'Unable to load food listings.'))
  }, [])

  const getId = (listing) => listing.id || listing._id
  const toggle = async (listing) => {
    const status = listing.status === 'paused' ? 'active' : 'paused'
    setApiError('')
    if (isMongoId(getId(listing))) {
      try {
        await apiRequest(`/api/listings/${getId(listing)}`, {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        })
      } catch (error) {
        setApiError(error.message || 'Unable to update this listing.')
        return
      }
    }
    setListings((current) => current.map((item) => getId(item) === getId(listing) ? { ...item, status } : item))
  }

  const startEdit = (listing) => {
    setEditing(listing)
    setEditErrors({})
    setEditForm({
      title: listing.title || '',
      originalPrice: listing.originalPrice == null ? '' : String(listing.originalPrice),
      discountedPrice: listing.discountedPrice == null ? '' : String(listing.discountedPrice),
      quantity: listing.quantity == null ? '' : String(listing.quantity),
      expiresAt: toDateTimeLocalValue(listing.expiresAt) || toDateTimeLocalValue(new Date(Date.now() + 2 * 60 * 60 * 1000)),
    })
  }

  const saveEdit = async (event) => {
    event.preventDefault()
    const originalPrice = Number(editForm.originalPrice)
    const discountedPrice = Number(editForm.discountedPrice)
    const quantity = Number(editForm.quantity)
    const nextErrors = {}
    if (!editForm.title.trim()) nextErrors.title = 'Enter a listing title.'
    if (!Number.isFinite(originalPrice) || originalPrice <= 0) nextErrors.originalPrice = 'Original price must be greater than Rs. 0.'
    if (!Number.isFinite(discountedPrice) || discountedPrice <= 0) nextErrors.discountedPrice = 'Selling price must be greater than Rs. 0.'
    else if (Number.isFinite(originalPrice) && originalPrice > 0 && discountedPrice >= originalPrice) nextErrors.discountedPrice = 'Selling price must be less than the original price.'
    if (editForm.quantity.trim() === '' || !Number.isFinite(quantity) || quantity < 0) nextErrors.quantity = 'Quantity must be zero or more.'
    const expiryDate = editForm.expiresAt ? new Date(editForm.expiresAt) : null
    if (!expiryDate || Number.isNaN(expiryDate.getTime())) nextErrors.expiresAt = 'Select a valid expiry date and time.'
    else if (expiryDate <= new Date()) nextErrors.expiresAt = 'Expiry date and time must be in the future.'
    setEditErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    const listingId = getId(editing)
    const isoExpiry = expiryDate.toISOString()
    const updates = {
      title: editForm.title,
      originalPrice,
      discountedPrice,
      quantity,
      expiresAt: isoExpiry,
      pickupDeadline: isoExpiry,
    }
    setApiError('')
    let updatedListing = null
    if (isMongoId(listingId)) {
      try {
        updatedListing = await apiRequest(`/api/listings/${listingId}`, {
          method: 'PATCH',
          body: JSON.stringify(updates),
        })
      } catch (error) {
        setApiError(error.message || 'Unable to save this listing.')
        return
      }
    }
    setListings((current) => current.map((item) => getId(item) === listingId
      ? (updatedListing || { ...item, ...updates, pickupDeadline: formatExpiryDateTime(isoExpiry) })
      : item))
    setEditing(null)
  }

  const confirmDelete = async () => {
    const listingId = getId(deleting)
    setApiError('')
    if (isMongoId(listingId)) {
      try {
        await apiRequest(`/api/listings/${listingId}`, { method: 'DELETE' })
      } catch (error) {
        setApiError(error.message || 'Unable to delete this listing.')
        return
      }
    }
    setListings((current) => current.filter((item) => getId(item) !== listingId))
    setDeleting(null)
  }

  return (
    <div className="p-5 md:p-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-[28px] font-bold">My Food Listings</h1>
          <p className="text-neutral-600">Manage active and paused deals.</p>
        </div>
        <Link to="/business/listings/new" className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 font-semibold text-white"><Plus size={18}/>Add Listing</Link>
      </div>
      {apiError && <p role="alert" className="mt-4 rounded-md bg-error-soft p-3 text-sm text-red-800">{apiError}</p>}
      <div className="mt-6 grid gap-4">
        {listings.filter((deal) => !isDealExpired(deal, now)).map((deal) => {
          const expiryInfo = deal.expiresAt ? formatTimeRemaining(deal.expiresAt, now) : null
          const expiryDisplay = formatExpiryDateTime(deal.expiresAt) || deal.pickupDeadline
          return (
            <article key={getId(deal)} className="flex flex-wrap items-center gap-4 rounded-lg border border-outline bg-white p-4">
              <img src={deal.imageUrl} alt={deal.title} className="h-20 w-24 rounded-md object-cover"/>
              <div className="min-w-[180px] flex-1">
                <h2 className="font-headline font-bold">{deal.title}</h2>
                <p className="text-sm text-neutral-500">
                  {deal.quantity} left · {expiryInfo ? <span className={expiryInfo.urgent ? 'font-semibold text-error' : ''}>{expiryInfo.label}</span> : null}{expiryInfo && expiryDisplay ? ' · ' : ''}{expiryDisplay ? `Until ${expiryDisplay}` : ''}
                </p>
              </div>
              <p className="font-headline font-bold text-primary tabular-nums">Rs. {deal.discountedPrice}</p>
              <StatusBadge status={deal.status}/>
              <button type="button" onClick={() => startEdit(deal)} className="inline-flex h-10 items-center gap-2 rounded-md border border-outline px-3 text-sm font-semibold" aria-label={`Edit ${deal.title}`}><Edit3 size={16}/>Edit</button>
              <button type="button" onClick={() => toggle(deal)} className="grid h-10 w-10 place-items-center rounded-md border border-outline" title={deal.status === 'paused' ? 'Resume' : 'Pause'} aria-label={`${deal.status === 'paused' ? 'Resume' : 'Pause'} ${deal.title}`}>{deal.status === 'paused' ? <Play size={18}/> : <Pause size={18}/>}</button>
              <button type="button" onClick={() => setDeleting(deal)} className="grid h-10 w-10 place-items-center rounded-md border border-error text-error" title="Delete" aria-label={`Delete ${deal.title}`}><Trash2 size={18}/></button>
            </article>
          )
        })}
      </div>

      {editing && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-labelledby="edit-listing-title">
          <form noValidate onSubmit={saveEdit} className="w-full max-w-lg rounded-lg bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 id="edit-listing-title" className="font-headline text-xl font-bold">Edit listing</h2>
              <button type="button" onClick={() => setEditing(null)} aria-label="Close edit listing"><X size={20}/></button>
            </div>
            {Object.values(editErrors).some(Boolean) && <p role="alert" className="mt-4 rounded-md bg-error-soft p-3 text-sm text-red-800">Please correct the highlighted fields before saving.</p>}
            {Object.entries({ title: 'Listing title', originalPrice: 'Original price', discountedPrice: 'Selling price', quantity: 'Quantity' }).map(([key, label]) => (
              <label key={key} className="mt-4 block text-sm font-semibold">{label}
                <input type={key === 'title' ? 'text' : 'number'} min={key === 'title' ? undefined : key === 'quantity' ? '0' : '0.01'} step={key === 'title' ? undefined : key === 'quantity' ? '1' : '0.01'} value={editForm[key]} onChange={(event) => {
                  setEditForm((current) => ({ ...current, [key]: event.target.value }))
                  setEditErrors((current) => ({ ...current, [key]: '' }))
                }} aria-invalid={Boolean(editErrors[key])} aria-describedby={editErrors[key] ? `edit-${key}-error` : undefined} className={`mt-2 w-full rounded-md border px-4 py-3 ${editErrors[key] ? 'border-error' : 'border-outline'}`}/>
                {editErrors[key] && <span id={`edit-${key}-error`} className="mt-1 block text-sm text-error">{editErrors[key]}</span>}
              </label>
            ))}
            <label className="mt-4 block text-sm font-semibold">Expiry date &amp; time
              <input
                type="datetime-local"
                min={toDateTimeLocalValue(new Date())}
                value={editForm.expiresAt}
                onChange={(event) => {
                  setEditForm((current) => ({ ...current, expiresAt: event.target.value }))
                  setEditErrors((current) => ({ ...current, expiresAt: '' }))
                }}
                aria-invalid={Boolean(editErrors.expiresAt)}
                aria-describedby={editErrors.expiresAt ? 'edit-expiresAt-error' : undefined}
                className={`mt-2 w-full rounded-md border px-4 py-3 ${editErrors.expiresAt ? 'border-error' : 'border-outline'}`}
              />
              {editErrors.expiresAt && <span id="edit-expiresAt-error" className="mt-1 block text-sm text-error">{editErrors.expiresAt}</span>}
            </label>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setEditing(null)} className="rounded-md border border-outline px-4 py-2 font-semibold">Cancel</button>
              <button className="rounded-md bg-primary px-4 py-2 font-semibold text-white">Save Changes</button>
            </div>
          </form>
        </div>
      )}
      {deleting && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-labelledby="delete-listing-title">
          <div className="w-full max-w-md rounded-lg bg-white p-6">
            <h2 id="delete-listing-title" className="font-headline text-xl font-bold">Delete listing?</h2>
            <p className="mt-2 text-sm text-neutral-600">This will remove “{deleting.title}” from your food listings.</p>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setDeleting(null)} className="rounded-md border border-outline px-4 py-2 font-semibold">Keep Listing</button>
              <button type="button" onClick={confirmDelete} className="rounded-md bg-error px-4 py-2 font-semibold text-white">Delete Listing</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
