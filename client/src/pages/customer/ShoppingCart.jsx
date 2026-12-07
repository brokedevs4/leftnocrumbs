import { Link } from 'react-router-dom'
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import Navbar from '../../components/Navbar'
import { useCart } from '../../context/CartContext'

export default function ShoppingCart() {
  const { items, updateQuantity, removeItem, subtotal } = useCart()

  return (
    <div className="min-h-screen">
      <Navbar/>
      <main className="min-h-[calc(100vh-76px)] bg-surface-muted">
        <div className="container-app py-8">
          <h1 className="font-headline text-[28px] font-bold md:text-[36px]">Your cart</h1>
          {items.length === 0
            ? <div className="mt-8 rounded-lg border border-outline bg-white p-12 text-center">
              <ShoppingBag className="mx-auto text-primary" size={40}/>
              <h2 className="mt-4 font-headline text-xl font-bold">Your cart is empty</h2>
              <Link to="/explore" className="mt-5 inline-block rounded-md bg-primary px-5 py-3 font-semibold text-white">Explore Deals</Link>
            </div>
            : <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
              <div className="space-y-4">
                {items.map((item) => (
                  <article key={item.id} className="flex items-center gap-4 rounded-lg border border-outline bg-white p-4">
                    <img src={item.imageUrl} alt={item.title} className="h-24 w-24 rounded-md object-cover"/>
                    <div className="flex-1">
                      <p className="text-xs font-bold text-primary">{item.businessName}</p>
                      <h2 className="font-headline font-bold">{item.title}</h2>
                      <p className="mt-1 font-headline font-bold text-primary tabular-nums">Rs. {item.discountedPrice}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button type="button" aria-label={`Decrease ${item.title} quantity`} onClick={() => updateQuantity(item.id, item.quantity - 1)} className="grid h-9 w-9 place-items-center rounded-md border border-outline"><Minus size={16}/></button>
                      <span className="w-6 text-center tabular-nums">{item.quantity}</span>
                      <button type="button" aria-label={`Increase ${item.title} quantity`} onClick={() => updateQuantity(item.id, item.quantity + 1)} className="grid h-9 w-9 place-items-center rounded-md border border-outline"><Plus size={16}/></button>
                    </div>
                    <button type="button" onClick={() => removeItem(item.id)} className="text-error" aria-label={`Remove ${item.title} from cart`}><Trash2 size={18}/></button>
                  </article>
                ))}
              </div>
              <aside className="h-fit rounded-lg border border-outline bg-white p-6">
                <h2 className="font-headline text-xl font-bold">Order summary</h2>
                <div className="mt-5 flex justify-between"><span>Subtotal</span><b className="tabular-nums">Rs. {subtotal}</b></div>
                <Link to="/checkout" className="mt-6 block rounded-md bg-primary py-3 text-center font-semibold text-white">Proceed to Checkout</Link>
              </aside>
            </div>}
        </div>
      </main>
    </div>
  )
}
