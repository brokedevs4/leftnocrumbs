import { Heart, MapPin, Clock, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatExpiryDateTime, formatTimeRemaining, useNow } from '../utils/expiry'

export default function DealCard({ deal, favourite=false, onFavourite }) {
  const now = useNow(30000)
  const expiryInfo = deal.expiresAt ? formatTimeRemaining(deal.expiresAt, now) : null
  const expiryLabel = formatExpiryDateTime(deal.expiresAt) || deal.pickupDeadline

  return (
    <article className="relative overflow-hidden rounded-lg border border-outline-warm bg-white shadow-[0_8px_24px_rgba(38,38,38,.06)]">
      <div className="relative">
        <Link to={`/deals/${deal.id}`} className="block">
          <img src={deal.imageUrl} alt={deal.title} className="w-full aspect-[4/3] object-cover"/>
          {Number(deal.discountPercent) > 0 && <span className="absolute left-3 top-3 rounded-full bg-sunny-yellow px-3 py-1 text-xs font-bold tabular-nums">-{deal.discountPercent}%</span>}
          {expiryInfo && (
            <span className={`absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold shadow ${expiryInfo.urgent ? 'bg-error text-white' : 'bg-charcoal/85 text-white'}`}>
              <Clock size={12}/> {expiryInfo.label}
            </span>
          )}
        </Link>
        {onFavourite && <button type="button" onClick={() => onFavourite(deal)} className={`absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full shadow ${favourite?'bg-primary text-white':'bg-white text-charcoal'}`} aria-label={favourite ? `Remove ${deal.businessName} from favourites` : `Save ${deal.businessName} to favourites`}><Heart size={18} fill={favourite?'currentColor':'none'}/></button>}
      </div>
      <div className="p-4">
        <p className="text-xs font-bold text-primary uppercase">{deal.category}</p>
        <Link to={`/deals/${deal.id}`}><h3 className="mt-1 font-headline text-[18px] font-bold">{deal.title}</h3></Link>
        <p className="mt-1 text-sm text-neutral-500">{deal.businessName}</p>
        <div className="mt-3 flex items-center justify-between">
          <div><span className="text-sm text-neutral-400 line-through tabular-nums">Rs. {deal.originalPrice}</span><span className="ml-2 font-headline font-bold text-primary tabular-nums">Rs. {deal.discountedPrice}</span></div>
          <span className="flex items-center gap-1 text-sm"><Star size={14} className="fill-warning text-warning"/> {deal.rating}</span>
        </div>
        <div className="mt-3 pt-3 border-t border-outline flex items-center justify-between gap-2 text-xs text-neutral-600">
          <span className="flex items-center gap-1 truncate"><Clock size={14} className="shrink-0"/> Expires {expiryLabel}</span>
          <span className="flex items-center gap-1 shrink-0"><MapPin size={14}/> {deal.distance}</span>
        </div>
      </div>
    </article>
  )
}
