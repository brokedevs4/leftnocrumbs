import { useEffect, useMemo, useRef, useState } from 'react'
import { LocateFixed, List, Map as MapIcon, MapPin } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import L from 'leaflet'
import Navbar from '../../components/Navbar'
import DealCard from '../../components/DealCard'
import { mockDeals } from '../../mockData'
import { apiRequest } from '../../api/client'
import { isDealExpired, useNow } from '../../utils/expiry'

const categories = ['All', 'Bakery & Pastries', 'Sweets & Mithai', 'Meals & Savoury', 'Beverages', 'Surprise Bag']

export default function ExploreDeals() {
  const location = useLocation()
  const [deals, setDeals] = useState(mockDeals)
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [area, setArea] = useState(() => new URLSearchParams(location.search).get('area') || 'Gulberg III, Lahore')
  const [locationMessage, setLocationMessage] = useState('Enter your area manually or use your device location.')
  const [apiError, setApiError] = useState('')
  const [view, setView] = useState('list')
  const mapRef = useRef(null)
  const now = useNow(10000)

  useEffect(() => {
    const requestedArea = new URLSearchParams(location.search).get('area')
    if (requestedArea) setArea(requestedArea)
  }, [location.search])

  useEffect(() => {
    apiRequest('/api/deals')
      .then((data) => {
        if (Array.isArray(data)) setDeals(data)
      })
      .catch((error) => {
        setDeals([])
        setApiError(error.message || 'Unable to load deals.')
      })
  }, [])

  const filteredDeals = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return deals.filter((deal) => (
      !isDealExpired(deal, now)
      && (category === 'All' || deal.category === category)
      && (!normalizedQuery
        || deal.title.toLowerCase().includes(normalizedQuery)
        || deal.businessName.toLowerCase().includes(normalizedQuery))
    ))
  }, [deals, category, query, now])

  useEffect(() => {
    if (view !== 'map' || !mapRef.current) return undefined

    const map = L.map(mapRef.current).setView([31.5204, 74.3587], 12)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
    }).addTo(map)

    filteredDeals.forEach((deal, index) => {
      const popup = document.createElement('div')
      const title = document.createElement('strong')
      title.textContent = deal.title
      const price = document.createElement('p')
      price.textContent = `Rs. ${deal.discountedPrice}`
      popup.append(title, price)

      const marker = L.marker([
        31.5204 + (index - 0.5) * 0.015,
        74.3587 + (index - 0.5) * 0.018,
      ]).addTo(map).bindPopup(popup)
      marker.on('click', () => marker.openPopup())
    })

    return () => map.remove()
  }, [view, filteredDeals])

  const detectLocation = () => {
    setLocationMessage('Checking your device location...')
    try {
      const geolocation = navigator.geolocation
      if (!geolocation) {
        setLocationMessage('Device location is unsupported. Enter your area manually.')
        return
      }

      geolocation.getCurrentPosition(
        ({ coords }) => {
          setArea(`${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`)
          setLocationMessage('Location detected. Showing nearby deals.')
        },
        () => setLocationMessage('Could not access your location. Enter your area manually.'),
        { timeout: 10000, maximumAge: 60000 },
      )
    } catch {
      setLocationMessage('Could not access your location. Enter your area manually.')
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar/>
      <main className="bg-surface-muted">
        <div className="container-app py-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-headline text-[28px] font-bold md:text-[40px]">Explore deals near you</h1>
              <p className="text-neutral-600">Fresh surplus food, ready for pickup.</p>
            </div>
            <div className="flex rounded-md border border-outline bg-white p-1">
              <button type="button" onClick={() => setView('list')} className={`flex items-center gap-2 rounded-sm px-3 py-2 ${view === 'list' ? 'bg-primary text-white' : ''}`}><List size={17}/>List</button>
              <button type="button" onClick={() => setView('map')} className={`flex items-center gap-2 rounded-sm px-3 py-2 ${view === 'map' ? 'bg-primary text-white' : ''}`}><MapIcon size={17}/>Map</button>
            </div>
          </div>

          <div className="mt-6 grid gap-3 rounded-lg border border-outline bg-white p-4 lg:grid-cols-[1fr_220px_180px]">
            <label className="relative">
              <MapPin className="absolute left-3 top-3 text-primary" size={18}/>
              <input value={area} onChange={(event) => setArea(event.target.value)} className="w-full rounded-md border border-outline py-3 pl-10 pr-3" placeholder="Enter your area" aria-label="Area"/>
            </label>
            <input value={query} onChange={(event) => setQuery(event.target.value)} className="rounded-md border border-outline px-4 py-3" placeholder="Search deals" aria-label="Search deals"/>
            <button type="button" onClick={detectLocation} className="flex items-center justify-center gap-2 rounded-md bg-primary-soft px-4 py-3 font-semibold text-primary"><LocateFixed size={18}/>Use My Location</button>
          </div>

          <p role="status" className="mt-3 text-sm text-neutral-600">{locationMessage}</p>
          {apiError && <p role="alert" className="mt-2 text-sm text-error">{apiError}</p>}

          <div className="mt-5 flex flex-wrap gap-2">
            {categories.map((item) => (
              <button key={item} type="button" onClick={() => setCategory(item)} className={`rounded-full border px-4 py-2 text-sm ${category === item ? 'border-primary bg-primary text-white' : 'border-outline bg-white'}`}>{item}</button>
            ))}
          </div>

          {filteredDeals.length === 0 && <p className="mt-6 rounded-lg border border-outline bg-white p-8 text-center text-neutral-600">No deals match your filters. Try another category, search, or area.</p>}

          {view === 'map'
            ? <div ref={mapRef} className="mt-6 h-[520px] w-full rounded-lg border border-outline" aria-label="Map of available deals"/>
            : <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredDeals.map((deal) => <DealCard key={deal.id} deal={deal}/>)}
            </div>}
        </div>
      </main>
    </div>
  )
}
