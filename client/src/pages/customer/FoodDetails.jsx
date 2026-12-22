import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, AlertTriangle, Clock, Heart, MapPin, Minus, Plus, Star } from 'lucide-react'
import Navbar from '../../components/Navbar'
import { useCart } from '../../context/CartContext'
import { getFavouriteIds, setFavouriteIds } from '../../favouriteStore'
import { mockDeals } from '../../mockData'
import { apiRequest } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import { formatExpiryDateTime, formatTimeRemaining, isDealExpired, useNow } from '../../utils/expiry'

const isMongoId = (value) => /^[a-f\d]{24}$/i.test(String(value))

export default function FoodDetails() {
  const { id } = useParams()
  const localDeal = mockDeals.find((item) => item.id === id)
  const [deal, setDeal] = useState(localDeal || null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const [favourite, setFavourite] = useState(() => localDeal ? getFavouriteIds().includes(localDeal.businessId || localDeal.id) : false)
  const [apiError, setApiError] = useState('')
  const { addItem, removeItem } = useCart()
  const { user } = useAuth()
  const now = useNow(1000)
  const expired = deal ? isDealExpired(deal, now) : false
  const expiryInfo = deal?.expiresAt ? formatTimeRemaining(deal.expiresAt, now, { includeSeconds: true }) : null
  const expiryDisplay = formatExpiryDateTime(deal?.expiresAt) || deal?.pickupDeadline

  useEffect(() => {
    if (deal && expired) {
      removeItem(deal.id || deal._id)
    }
  }, [deal, expired, removeItem])

  useEffect(() => {
    let active = true
    if (!isMongoId(id) && localDeal) {
      setDeal(localDeal)
      setFavourite(getFavouriteIds().includes(localDeal.businessId || localDeal.id))
      setLoading(false)
      if (deal && expired) {
    return (
      <div className="min-h-screen">
        <Navbar/>
        <main className="container-app py-20 text-center">
          <AlertTriangle className="mx-auto text-error" size={40}/>
          <h1 className="mt-4 font-headline text-3xl font-bold">This deal has expired</h1>
          <p className="mt-2 text-neutral-600">Its expiry time has passed and it has been automatically removed from Left No Crumbs.</p>
          <Link to="/explore" className="mt-6 inline-flex rounded-md bg-primary px-5 py-3 font-semibold text-white">Explore Active Deals</Link>
        </main>
      </div>
    )
  }

  return () => { active = false }
    }
    setLoading(true)
    setApiError('')
    apiRequest(`/api/deals/${id}`)
      .then((data) => {
        if (!active) return
        const selectedDeal = data || localDeal || null
        setDeal(selectedDeal)
        if (selectedDeal) setFavourite(getFavouriteIds().includes(selectedDeal.businessId || selectedDeal.id))
        setLoading(false)
      })
      .catch((error) => {
        if (!active) return
        setDeal(null)
        setApiError(error.message || 'Deal not found.')
        setLoading(false)
      })
    if (deal && expired) {
    return (
      <div className="min-h-screen">
        <Navbar/>
        <main className="container-app py-20 text-center">
          <AlertTriangle className="mx-auto text-error" size={40}/>
          <h1 className="mt-4 font-headline text-3xl font-bold">This deal has expired</h1>
          <p className="mt-2 text-neutral-600">Its expiry time has passed and it has been automatically removed from Left No Crumbs.</p>
          <Link to="/explore" className="mt-6 inline-flex rounded-md bg-primary px-5 py-3 font-semibold text-white">Explore Active Deals</Link>
        </main>
      </div>
    )
  }

  return () => { active = false }
  }, [id])

  const add = () => {
    addItem(deal, quantity)
    setAdded(true)
  }
  const toggleFavourite = () => {
    const key = deal.businessId || deal.id
    const currentIds = getFavouriteIds()
    const nextIds = favourite ? currentIds.filter((value) => value !== key) : [...currentIds, key]
    setFavouriteIds(nextIds)
    setFavourite(!favourite)
    setApiError('')
    if (user?.role === 'customer' && isMongoId(key)) {
      apiRequest(`/api/customer/favourites/${key}`, { method: 'POST' }).catch((error) => {
        setFavouriteIds(currentIds)
        setFavourite(favourite)
        setApiError(error.message || 'Unable to update this favourite.')
      })
    }
  }

  if (loading) {
    return <div className="min-h-screen"><Navbar/><main className="container-app py-20 text-center text-neutral-600">Loading deal…</main></div>
  }

  if (!deal) {
    if (deal && expired) {
    return (
      <div className="min-h-screen">
        <Navbar/>
        <main className="container-app py-20 text-center">
          <AlertTriangle className="mx-auto text-error" size={40}/>
          <h1 className="mt-4 font-headline text-3xl font-bold">This deal has expired</h1>
          <p className="mt-2 text-neutral-600">Its expiry time has passed and it has been automatically removed from Left No Crumbs.</p>
          <Link to="/explore" className="mt-6 inline-flex rounded-md bg-primary px-5 py-3 font-semibold text-white">Explore Active Deals</Link>
        </main>
      </div>
    )
  }

  return (
      <div className="min-h-screen">
        <Navbar/>
        <main className="container-app py-20 text-center">
          <h1 className="font-headline text-3xl font-bold">Deal not found</h1>
          <p className="mt-2 text-neutral-600">This deal may no longer be available.</p>
          {apiError && <p role="status" className="mt-3 text-sm text-neutral-500">{apiError}</p>}
          <Link to="/explore" className="mt-6 inline-flex rounded-md bg-primary px-5 py-3 font-semibold text-white">Back to Explore</Link>
        </main>
      </div>
    )
  }

  if (deal && expired) {
    return (
      <div className="min-h-screen">
        <Navbar/>
        <main className="container-app py-20 text-center">
          <AlertTriangle className="mx-auto text-error" size={40}/>
          <h1 className="mt-4 font-headline text-3xl font-bold">This deal has expired</h1>
          <p className="mt-2 text-neutral-600">Its expiry time has passed and it has been automatically removed from Left No Crumbs.</p>
          <Link to="/explore" className="mt-6 inline-flex rounded-md bg-primary px-5 py-3 font-semibold text-white">Explore Active Deals</Link>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <Navbar/>
      <main className="bg-surface-muted">
        <div className="container-app py-8">
          <Link to="/explore" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowLeft size={16}/>Back to deals</Link>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.15fr_.85fr]">
            <img src={deal.imageUrl} alt={deal.title} className="aspect-[4/3] w-full rounded-lg border border-outline object-cover"/>
            <section className="rounded-lg border border-outline bg-white p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase text-primary">{deal.category}</p>
                  <h1 className="mt-2 font-headline text-[28px] font-bold md:text-[36px]">{deal.title}</h1>
                </div>
                <button type="button" onClick={toggleFavourite} aria-pressed={favourite} aria-label={favourite ? `Remove ${deal.businessName} from favourites` : `Save ${deal.businessName} to favourites`} className={`inline-flex shrink-0 items-center gap-2 rounded-md border px-3 py-2 text-sm font-semibold ${favourite ? 'border-primary bg-primary-soft text-primary' : 'border-outline'}`}>
                  <Heart size={17} fill={favourite ? 'currentColor' : 'none'}/>{favourite ? 'Saved' : 'Save shop'}
                </button>
              </div>
              <p className="mt-2 text-neutral-600">{deal.businessName}</p>
              {apiError && <p role="alert" className="mt-3 text-sm text-error">{apiError}</p>}
              <div className="mt-4 flex items-center gap-2"><Star size={18} className="fill-warning text-warning"/><b>{deal.rating}</b><span className="text-sm text-neutral-500">({deal.ratingCount} reviews)</span></div>
              <p className="mt-5 text-neutral-600">{deal.description}</p>
              <div className={`mt-5 rounded-md border p-3.5 flex flex-wrap items-center justify-between gap-2 ${expiryInfo?.urgent ? 'border-error bg-error-soft text-red-800' : 'border-primary/25 bg-primary-soft text-primary'}`}>
                <span className="inline-flex items-center gap-2 text-sm font-bold tabular-nums">
                  {expiryInfo?.urgent ? <AlertTriangle size={17}/> : <Clock size={17}/>}
                  {expiryInfo ? expiryInfo.label : `Expires ${expiryDisplay}`}
                </span>
                {expiryDisplay && (
                  <span className="text-xs font-semibold">Valid until {expiryDisplay}</span>
                )}
              </div>
              <div className="mt-4 flex flex-wrap gap-5 text-sm">
                <span className="flex items-center gap-2"><Clock size={17} className="text-primary"/>Expires {expiryDisplay}</span>
                <span className="flex items-center gap-2"><MapPin size={17} className="text-primary"/>{deal.distance}</span>
              </div>
              <div className="mt-6 flex items-end justify-between border-t border-outline pt-6">
                <div><p className="text-sm text-neutral-400 line-through tabular-nums">Rs. {deal.originalPrice}</p><p className="font-headline text-3xl font-bold text-primary tabular-nums">Rs. {deal.discountedPrice}</p></div>
                <div className="flex items-center gap-3">
                  <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((current) => Math.max(1, current - 1))} className="grid h-10 w-10 place-items-center rounded-md border border-outline"><Minus size={16}/></button>
                  <span className="tabular-nums font-bold">{quantity}</span>
                  <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((current) => Math.min(deal.quantity, current + 1))} className="grid h-10 w-10 place-items-center rounded-md border border-outline"><Plus size={16}/></button>
                </div>
              </div>
              <button type="button" onClick={add} className="mt-6 w-full rounded-md bg-primary py-3 font-semibold text-white">{added ? 'Added to Cart' : 'Add to Cart'}</button>
              {added && <Link to="/cart" className="mt-3 block text-center font-semibold text-primary">View cart</Link>}
            </section>
          </div>
        </div>
      </main>
    </div>
  )
}
