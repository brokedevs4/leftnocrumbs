import { startTransition } from 'react'
import { LayoutDashboard, PlusCircle, ClipboardList, ShoppingBag, LogOut, X } from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function BusinessSidebar({ open = false, onClose = () => {} }) {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const handleLogout = () => {
    onClose()
    navigate('/', { replace: true })
    startTransition(() => logout())
  }
  const items = [
    ['/business/dashboard', LayoutDashboard, 'Dashboard'],
    ['/business/listings/new', PlusCircle, 'Add Food'],
    ['/business/listings', ClipboardList, 'My Listings'],
    ['/business/orders', ShoppingBag, 'Orders'],
  ]
  return (
    <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col bg-charcoal p-6 text-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="mb-8 flex items-center justify-between font-headline text-lg font-bold">
        <span>BUSINESS PORTAL</span>
        <button type="button" className="lg:hidden" onClick={onClose} aria-label="Close business navigation"><X size={20}/></button>
      </div>
      <nav className="flex-1 flex flex-col gap-2">
        {items.map(([to, Icon, label]) => <NavLink key={to} to={to} onClick={onClose} className={({isActive}) => `flex items-center gap-3 px-4 py-3 rounded-md text-sm ${isActive?'bg-primary text-white':'text-neutral-300 hover:bg-white/10'}`}><Icon size={18}/>{label}</NavLink>)}
      </nav>
      <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 text-sm text-neutral-300"><LogOut size={18}/>Log Out</button>
    </aside>
  )
}
