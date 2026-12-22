import { startTransition, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Bell, Croissant, Menu, ShoppingCart, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()
  const { itemCount } = useCart()
  const navigate = useNavigate()
  const handleLogout = () => {
    setOpen(false)
    navigate('/', { replace: true })
    startTransition(() => logout())
  }
  const linkClass = ({ isActive }) => `font-body text-[15px] font-semibold ${isActive ? 'text-primary' : 'text-charcoal hover:text-primary'}`

  return (
    <header className="sticky top-0 z-50 border-b border-outline bg-white">
      <div className="container-app min-h-[76px] flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <span className="w-10 h-10 rounded-md bg-primary text-white flex items-center justify-center"><Croissant size={20}/></span>
          <span className="flex flex-col"><span className="font-headline text-[18px] font-bold leading-none">LEFT NO CRUMBS</span><span className="text-[11px] text-neutral-500 mt-1">Good food. Less waste.</span></span>
        </Link>
        <nav className="hidden lg:flex items-center gap-6" aria-label="Primary navigation">
          <NavLink to="/" className={linkClass}>Home</NavLink>
          <NavLink to="/explore" className={linkClass}>Explore Deals</NavLink>
          <a href="/#how-it-works" className="text-[15px] font-semibold text-charcoal hover:text-primary">How It Works</a>
          {!user && <Link to="/business/login" className="text-[15px] font-semibold text-primary hover:text-primary-hover">For Businesses</Link>}
        </nav>
        <div className="hidden lg:flex items-center gap-2">
          {user ? <>
            <button onClick={() => navigate('/notifications')} className="relative w-10 h-10 grid place-items-center rounded-md border border-outline" aria-label="Notifications"><Bell size={18}/></button>
            {user.role === 'customer' && <button onClick={() => navigate('/cart')} className="relative w-10 h-10 grid place-items-center rounded-md border border-outline" aria-label="Cart"><ShoppingCart size={18}/>{itemCount > 0 && <span className="absolute -top-2 -right-2 min-w-5 h-5 px-1 rounded-full bg-primary text-white text-xs grid place-items-center">{itemCount}</span>}</button>}
            {user.role === 'customer' && <div className="flex items-center gap-3 text-sm font-semibold"><Link to="/orders" className="hover:text-primary">Orders</Link><Link to="/favourites" className="hover:text-primary">Favourites</Link><Link to="/profile" className="hover:text-primary">Profile</Link></div>}
            {user.role === 'business' && <Link to="/business/dashboard" className="px-3 py-2 text-sm font-semibold hover:text-primary">Business Portal</Link>}
            <button onClick={handleLogout} className="px-4 py-2.5 rounded-md border border-outline text-[15px] font-semibold">Log Out</button>
          </> : <>
            <button onClick={() => navigate('/login')} className="px-4 py-2.5 rounded-md border border-outline text-[15px] font-semibold">Log In</button>
            <button onClick={() => navigate('/signup')} className="px-4 py-2.5 rounded-md bg-primary text-white text-[15px] font-semibold">Sign Up</button>
          </>}
        </div>
        <button className="lg:hidden w-10 h-10 grid place-items-center rounded-md border border-outline" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle navigation menu">{open ? <X/> : <Menu/>}</button>
      </div>
      {open && <div className="lg:hidden border-t border-outline p-4">
        <nav className="flex flex-col gap-2">
          <Link onClick={() => setOpen(false)} className="px-3 py-2 rounded-sm hover:bg-warm-cream" to="/">Home</Link>
          <Link onClick={() => setOpen(false)} className="px-3 py-2 rounded-sm hover:bg-warm-cream" to="/explore">Explore Deals</Link>
          {user?.role === 'customer' && <>
            <Link onClick={() => setOpen(false)} className="px-3 py-2" to="/orders">My Orders</Link>
            <Link onClick={() => setOpen(false)} className="px-3 py-2" to="/favourites">Favourites</Link>
            <Link onClick={() => setOpen(false)} className="px-3 py-2" to="/profile">Profile</Link>
            <Link onClick={() => setOpen(false)} className="px-3 py-2 flex items-center gap-2" to="/notifications"><Bell size={17}/>Notifications</Link>
            <Link onClick={() => setOpen(false)} className="px-3 py-2" to="/cart">Cart ({itemCount})</Link>
          </>}
          {user?.role === 'business' && <>
            <Link onClick={() => setOpen(false)} className="px-3 py-2" to="/business/dashboard">Business Portal</Link>
            <Link onClick={() => setOpen(false)} className="px-3 py-2 flex items-center gap-2" to="/notifications"><Bell size={17}/>Notifications</Link>
          </>}
          {user ? <button onClick={handleLogout} className="px-3 py-2 text-left">Log Out</button> : <>
            <Link onClick={() => setOpen(false)} className="px-3 py-2" to="/login">Log In</Link>
            <Link onClick={() => setOpen(false)} className="px-3 py-2" to="/signup">Sign Up</Link>
            <div className="my-1 border-t border-outline"/>
            <Link onClick={() => setOpen(false)} className="px-3 py-2 font-semibold text-primary" to="/business/login">For Businesses</Link>
          </>}
        </nav>
      </div>}
    </header>
  )
}
