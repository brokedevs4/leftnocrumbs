import { useState } from 'react'
import { ArrowLeft, Croissant, Eye, EyeOff, MapPin, Sparkles, Wallet } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { authApi } from '../../api/client'

export default function BusinessRegister() {
  const [form, setForm] = useState({
    shopName: '',
    ownerName: '',
    email: '',
    phone: '',
    category: 'Bakery',
    address: '',
    password: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const set = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }))
    setFieldErrors((current) => ({ ...current, [key]: '' }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')

    const payload = {
      shopName: form.shopName.trim(),
      ownerName: form.ownerName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      category: form.category,
      address: form.address.trim(),
      password: form.password,
    }

    const nextFieldErrors = {}
    if (!payload.phone) nextFieldErrors.phone = 'Phone number is required.'
    if (!payload.address) nextFieldErrors.address = 'Shop address is required.'
    setFieldErrors(nextFieldErrors)

    if (!payload.shopName || !payload.ownerName || !payload.email || payload.password.length < 6 || Object.keys(nextFieldErrors).length) {
      setError('Complete all required fields and use a password of at least 6 characters.')
      return
    }

    setLoading(true)
    try {
      const result = await authApi.businessRegister(payload)
      if (!result?.token || !result?.user) {
        throw new Error('Server returned an incomplete registration response.')
      }
      login(result.user, result.token)
      navigate('/business/dashboard', { replace: true })
    } catch (requestError) {
      setError(requestError.message || 'Unable to register your business.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="grid min-h-screen md:grid-cols-[40%_60%]">
      <aside className="relative flex flex-col justify-between overflow-hidden border-r border-outline-warm bg-warm-cream p-8 lg:p-12">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary-soft"/>
        <Link to="/" className="relative z-10 flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-md bg-primary text-white"><Croissant size={20}/></span>
          <b className="font-headline">LEFT NO CRUMBS</b>
        </Link>
        <div className="relative z-10">
          <h1 className="font-headline text-[32px] font-bold lg:text-[40px]">Turn Leftovers Into <span className="text-primary">Opportunity.</span></h1>
          <p className="mt-3 text-neutral-600">Recover value from surplus food and reach nearby customers.</p>
          <img className="mt-6 max-h-72 w-full rounded-lg object-cover" src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=85" alt="Bakery counter"/>
          <div className="mt-5 flex flex-wrap gap-3 text-sm">
            <span className="flex gap-2 rounded-md border bg-white px-3 py-2"><Wallet size={16}/>Recover revenue</span>
            <span className="flex gap-2 rounded-md border bg-white px-3 py-2"><MapPin size={16}/>Reach customers</span>
            <span className="flex gap-2 rounded-md border bg-white px-3 py-2"><Sparkles size={16}/>Less waste</span>
          </div>
        </div>
        <p className="relative z-10 text-sm text-neutral-500">Join the food-saving movement.</p>
      </aside>
      <section className="flex items-center px-6 py-10 md:px-12">
        <form onSubmit={submit} className="mx-auto w-full max-w-[560px]">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowLeft size={16}/>Back to Home</Link>
          <h2 className="mt-6 font-headline text-[28px] font-bold">Register your business</h2>
          <p className="mt-2 text-neutral-600">Create a shop profile and start posting food listings.</p>
          {error && <p role="alert" className="mt-4 rounded-md bg-error-soft p-3 text-sm text-red-800">{error}</p>}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {[
              ['shopName', 'Shop name', 'Butter & Crumb'],
              ['ownerName', 'Owner name', 'Adeel Ahmed'],
              ['phone', 'Phone number', '+92 300 1234567'],
              ['email', 'Email address', 'shop@example.com'],
            ].map(([key, label, placeholder]) => (
              <label key={key} className="text-sm font-semibold">{label}
                <input
                  type={key === 'email' ? 'email' : 'text'}
                  required
                  value={form[key]}
                  onChange={(event) => set(key, event.target.value)}
                  aria-invalid={Boolean(fieldErrors[key])}
                  aria-describedby={fieldErrors[key] ? `${key}-error` : undefined}
                  className={`mt-2 w-full rounded-md border px-4 py-3 ${fieldErrors[key] ? 'border-error' : 'border-outline'}`}
                  placeholder={placeholder}
                />
                {fieldErrors[key] && <span id={`${key}-error`} className="mt-1 block text-sm text-error">{fieldErrors[key]}</span>}
              </label>
            ))}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold">Category
              <select value={form.category} onChange={(event) => set('category', event.target.value)} className="mt-2 w-full rounded-md border border-outline px-4 py-3">
                <option>Bakery</option>
                <option>Sweet Shop</option>
                <option>Restaurant</option>
                <option>Cafe</option>
                <option>Other</option>
              </select>
            </label>
            <label className="text-sm font-semibold">Password
              <div className="relative mt-2">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={form.password}
                  onChange={(event) => set('password', event.target.value)}
                  className="w-full rounded-md border border-outline px-4 py-3 pr-12"
                  placeholder="At least 6 characters"
                />
                <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-3 text-neutral-500" aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <EyeOff size={20}/> : <Eye size={20}/>}
                </button>
              </div>
            </label>
          </div>
          <label className="mt-4 block text-sm font-semibold">Shop address
            <input
              required
              value={form.address}
              onChange={(event) => set('address', event.target.value)}
              aria-invalid={Boolean(fieldErrors.address)}
              aria-describedby={fieldErrors.address ? 'address-error' : undefined}
              className={`mt-2 w-full rounded-md border px-4 py-3 ${fieldErrors.address ? 'border-error' : 'border-outline'}`}
              placeholder="Gulberg III, Lahore"
            />
            {fieldErrors.address && <span id="address-error" className="mt-1 block text-sm text-error">{fieldErrors.address}</span>}
          </label>
          <button type="submit" disabled={loading} className="mt-6 w-full rounded-md bg-primary py-3 font-semibold text-white disabled:opacity-60">{loading ? 'Creating shop...' : 'Register Business'}</button>
          <p className="mt-5 text-center text-sm">Already registered? <Link to="/business/login" className="font-semibold text-primary">Log in</Link></p>
        </form>
      </section>
    </main>
  )
}
