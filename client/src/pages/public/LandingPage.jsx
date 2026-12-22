import { useEffect, useState } from 'react'
import { ArrowRight, LocateFixed, MapPin, Sparkles, Store, ShoppingBag, Heart, Leaf, Tag, Clock } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import DealCard from '../../components/DealCard'
import { mockDeals } from '../../mockData'
import { apiRequest } from '../../api/client'
import { isDealExpired, useNow } from '../../utils/expiry'

export default function LandingPage() {
  const [area,setArea] = useState('')
  const [locationMessage,setLocationMessage] = useState('')
  const [featuredDeals,setFeaturedDeals] = useState([])
  const navigate = useNavigate()
  const now = useNow(10000)

  useEffect(() => {
    let active = true
    apiRequest('/api/deals')
      .then((data) => {
        if (active) setFeaturedDeals(Array.isArray(data) ? data : mockDeals)
      })
      .catch(() => {
        if (active) setFeaturedDeals(mockDeals)
      })
    return () => { active = false }
  }, [])

  const activeFeaturedDeals = featuredDeals.filter((deal) => !isDealExpired(deal, now))

  const useLocation = () => {
    if (!navigator.geolocation) { setLocationMessage('Location is unavailable. Enter your area manually below.'); return }
    setLocationMessage('Detecting your location...')
    navigator.geolocation.getCurrentPosition(
      () => { setArea('Gulberg, Lahore'); setLocationMessage('Location detected. Showing deals near Gulberg.') },
      () => setLocationMessage('Location access was denied. Enter your area manually below.')
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar/>
      <main>
        <section className="bg-warm-cream py-12 lg:py-20">
          <div className="container-app grid lg:grid-cols-12 items-center gap-8">
            <div className="lg:col-span-6 flex flex-col items-start gap-6">
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-soft text-primary text-xs font-bold"><Sparkles size={14}/> FIGHT FOOD WASTE. SAVE MONEY.</span>
              <h1 className="font-headline text-[32px] md:text-[56px] font-extrabold leading-[1.1]">Good Food Deserves a <span className="text-primary">Second Chance.</span></h1>
              <p className="text-lg text-neutral-600 max-w-xl">Discover delicious leftover food from your favourite local bakeries and restaurants at 50–70% off. Save money, enjoy great food, and help reduce waste.</p>
              <div className="flex flex-wrap gap-4">
                <button onClick={() => navigate('/explore')} className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md bg-primary text-white font-semibold">Explore Nearby Deals <ArrowRight size={18}/></button>
                <a href="#how-it-works" className="inline-flex items-center px-6 py-3.5 rounded-md border border-outline bg-white font-semibold">How It Works</a>
                <button onClick={() => navigate('/business/register')} className="inline-flex items-center px-6 py-3.5 rounded-md border border-primary text-primary font-semibold">Partner With Us</button>
              </div>
              <div className="flex flex-wrap gap-5 text-sm">
                <span className="flex items-center gap-2"><span className="w-7 h-7 rounded-full bg-sunny-yellow grid place-items-center"><Tag size={14}/></span>Up to 70% OFF</span>
                <span className="flex items-center gap-2"><span className="w-7 h-7 rounded-full bg-primary-soft grid place-items-center text-primary"><Store size={14}/></span>Local businesses</span>
                <span className="flex items-center gap-2"><span className="w-7 h-7 rounded-full bg-success-soft grid place-items-center text-green-700"><Leaf size={14}/></span>Less food waste</span>
              </div>
            </div>
            <div className="lg:col-span-6 relative">
              <img className="w-full aspect-[4/3] object-cover rounded-lg border border-outline-warm shadow-lg" src="https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=85" alt="Fresh bakery pastries and bread"/>
              <div className="mt-3 sm:mt-0 sm:absolute sm:top-5 sm:right-5 bg-sunny-yellow px-4 py-3 rounded-lg flex items-center gap-3 shadow-md"><span className="w-9 h-9 rounded-md bg-white grid place-items-center text-primary"><Tag size={17}/></span><div><div className="text-xs font-bold">Today&apos;s Special</div><div className="font-headline font-bold tabular-nums">Up to 70% OFF</div></div></div>
              <div className="mt-3 sm:mt-0 sm:absolute sm:bottom-5 sm:left-5 bg-white px-4 py-3 rounded-lg flex items-center gap-3 shadow-md border border-outline"><span className="w-9 h-9 rounded-md bg-primary-soft grid place-items-center text-primary"><Clock size={17}/></span><div><div className="text-sm font-semibold">Fresh deals near you</div><div className="text-sm text-neutral-500">Find food before closing time</div></div></div>
            </div>
          </div>
        </section>

        <section className="border-b border-outline py-8">
          <form className="container-app" onSubmit={e => {e.preventDefault();navigate(`/explore${area?`?area=${encodeURIComponent(area)}`:''}`)}}>
            <div className="rounded-lg border border-outline shadow-sm p-4 md:p-6">
              <div className="grid lg:grid-cols-12 gap-3">
                <label className="lg:col-span-7 relative"><MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" size={20}/><input value={area} onChange={e=>setArea(e.target.value)} className="w-full rounded-md border border-outline py-3 pl-12 pr-4" placeholder="Enter your area or allow location access"/></label>
                <button type="button" onClick={useLocation} className="lg:col-span-3 inline-flex justify-center items-center gap-2 rounded-md bg-primary-soft text-primary py-3 font-semibold"><LocateFixed size={18}/>Use My Location</button>
                <button type="submit" className="lg:col-span-2 rounded-md bg-primary text-white py-3 font-semibold">Find Deals</button>
              </div>
              {locationMessage && <p role="status" className="mt-3 text-sm text-neutral-600">{locationMessage}</p>}
              <div className="mt-4 flex flex-wrap gap-2 items-center"><span className="text-xs font-bold text-neutral-500 mr-1">Popular:</span>{['Gulberg III, Lahore','Clifton Block 4, Karachi','F-7 Markaz, Islamabad'].map(item=><button key={item} type="button" onClick={()=>setArea(item)} className="px-3 py-1 rounded-full border border-outline-warm bg-warm-cream text-xs">{item.split(',')[0]}</button>)}</div>
            </div>
          </form>
        </section>

        <section id="how-it-works" className="py-16">
          <div className="container-app">
            <div className="text-center max-w-2xl mx-auto"><h2 className="font-headline text-[28px] md:text-[40px] font-bold">Saving food is easier than ever.</h2><p className="mt-3 text-neutral-600">Three simple steps to rescue fresh bakery boxes, sweets, and meals during a shop&apos;s final two hours.</p></div>
            <div className="mt-10 grid md:grid-cols-3 gap-6">
              {[['Discover Nearby Deals',Store,'Find bakeries and restaurants selling their remaining food at amazing discounts.'],['Reserve Your Food',ShoppingBag,'Choose your favourite deals and place your order before the shop closes.'],['Enjoy & Reduce Waste',Heart,'Collect delicious food while helping local businesses reduce food waste.']].map(([title,Icon,copy])=><article key={title} className="rounded-lg border border-outline-warm bg-warm-cream p-8"><div className="w-12 h-12 rounded-md bg-white border border-outline-warm grid place-items-center text-primary"><Icon/></div><h3 className="mt-5 font-headline text-xl font-bold">{title}</h3><p className="mt-2 text-neutral-600">{copy}</p></article>)}
            </div>
          </div>
        </section>

        <section id="deals" className="py-16 border-t border-outline">
          <div className="container-app">
            <div className="flex items-end justify-between mb-8"><div><h2 className="font-headline text-[28px] md:text-[40px] font-bold">Deals worth grabbing.</h2><p className="mt-2 text-lg text-neutral-600">Great food. Smaller prices. Less waste.</p></div></div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">{activeFeaturedDeals.slice(0,4).map(deal=><DealCard key={deal.id} deal={deal}/>)}</div>
          </div>
        </section>
      </main>
      <Footer/>
    </div>
  )
}
