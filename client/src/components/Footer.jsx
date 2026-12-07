import { Croissant } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-charcoal text-white">
      <div className="container-app py-12 grid gap-8 md:grid-cols-4">
        <div><div className="flex items-center gap-2 font-headline font-bold"><Croissant size={22}/> LEFT NO CRUMBS</div><p className="mt-4 text-sm text-neutral-300 max-w-xs">Good food deserves a second chance.</p></div>
        <div><h3 className="font-headline font-bold">Discover</h3><div className="mt-3 flex flex-col gap-2 text-sm text-neutral-300"><Link to="/explore">Explore deals</Link><Link to="/favourites">Favourites</Link></div></div>
        <div><h3 className="font-headline font-bold">For businesses</h3><div className="mt-3 flex flex-col gap-2 text-sm text-neutral-300"><Link to="/business/register">Join as a business</Link><Link to="/business/login">Business login</Link></div></div>
        <div><h3 className="font-headline font-bold">Support</h3><p className="mt-3 text-sm text-neutral-300">help@leftnocrumbs.pk<br/>Lahore, Pakistan</p></div>
      </div>
    </footer>
  )
}
