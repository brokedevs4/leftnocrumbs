import { useEffect, useState } from 'react'
import Navbar from '../../components/Navbar'
import DealCard from '../../components/DealCard'
import { mockDeals } from '../../mockData'
import { getFavouriteIds, setFavouriteIds } from '../../favouriteStore'
import { apiRequest } from '../../api/client'
import { isDealExpired, useNow } from '../../utils/expiry'

const isMongoId = (id) => /^[a-f\d]{24}$/i.test(String(id))

export default function MyFavourites() {
  const [favouriteIds, setIds] = useState(() => getFavouriteIds())
  const [favouriteDeals, setFavouriteDeals] = useState(null)
  const [apiError, setApiError] = useState('')
  const now = useNow(10000)

  useEffect(() => {
    apiRequest('/api/customer/favourites')
      .then((data) => {
        if (Array.isArray(data)) {
          setFavouriteDeals(data)
          const ids = [...new Set(data.map((deal) => deal.businessId || deal.id || deal._id))]
          setIds(ids)
          setFavouriteIds(ids)
        }
      })
      .catch((error) => setApiError(error.message || 'Unable to load favourites.'))
  }, [])

  const toggle = async (deal) => {
    const key = deal.businessId || deal.id
    const wasFavourite = favouriteIds.includes(key)
    const previousDeals = favouriteDeals
    const next = wasFavourite
      ? favouriteIds.filter((id) => id !== key)
      : [...favouriteIds, key]
    setIds(next)
    setFavouriteIds(next)
    setApiError('')
    if (favouriteDeals) {
      setFavouriteDeals((current) => wasFavourite
        ? current.filter((item) => (item.businessId || item.id) !== key)
        : current)
    }
    if (isMongoId(key)) {
      try {
        await apiRequest(`/api/customer/favourites/${key}`, { method: 'POST' })
      } catch (error) {
        setIds(favouriteIds)
        setFavouriteIds(favouriteIds)
        if (previousDeals) setFavouriteDeals(previousDeals)
        setApiError(error.message || 'Unable to update this favourite.')
      }
    }
  }
  const favourites = (favouriteDeals === null
    ? mockDeals.filter((deal) => favouriteIds.includes(deal.businessId || deal.id))
    : favouriteDeals
  ).filter((deal) => !isDealExpired(deal, now))

  return (
    <div className="min-h-screen">
      <Navbar/>
      <main className="min-h-[calc(100vh-76px)] bg-surface-muted">
        <div className="container-app py-8">
          <h1 className="font-headline text-[28px] md:text-[36px] font-bold">My favourites</h1>
          <p className="mt-2 text-neutral-600">Shops and deals you have saved.</p>
          {apiError && <p role="alert" className="mt-4 rounded-md bg-error-soft p-3 text-sm text-red-800">{apiError}</p>}
          {favourites.length
            ? <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{favourites.map((deal) => <DealCard key={deal.id} deal={deal} favourite onFavourite={toggle}/>)}</div>
            : <p className="mt-6 rounded-lg border border-outline bg-white p-8 text-center text-neutral-600">You haven&apos;t saved any shops yet.</p>}
        </div>
      </main>
    </div>
  )
}
