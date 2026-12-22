import { useState } from 'react'
import { ArrowLeft, Croissant, Eye, EyeOff, Leaf, Store, Tag } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { authApi } from '../../api/client'

export default function CustomerSignUp() {
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const submit = async (event) => {
    event.preventDefault()
    setError('')

    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      password: form.password,
    }

    if (!payload.name || !payload.email || payload.password.length < 6 || payload.phone.length < 10) {
      setError('Complete all fields with a valid phone number and a password of at least 6 characters.')
      return
    }

    setLoading(true)
    try {
      const result = await authApi.customerRegister(payload)
      if (!result?.token || !result?.user) {
        throw new Error('Server returned an incomplete registration response.')
      }
      login(result.user, result.token)
      navigate('/explore', { replace: true })
    } catch (requestError) {
      setError(requestError.message || 'Unable to create your account.')
    } finally {
      setLoading(false)
    }
  }

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }))

  return (
    <main className="grid min-h-screen md:grid-cols-[40%_60%]">
      <aside className="relative flex flex-col justify-between overflow-hidden border-b border-outline-warm bg-warm-cream p-6 md:border-b-0 md:border-r md:p-10">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary-soft"/>
        <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-sunny-yellow/40"/>
        <Link to="/" className="relative z-10 flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-md bg-primary text-white"><Croissant size={20}/></span>
          <span><b className="block font-headline leading-none">LEFT NO CRUMBS</b><small className="text-neutral-500">Good food. Less waste.</small></span>
        </Link>
        <div className="relative z-10 my-8">
          <h1 className="font-headline text-[32px] font-bold lg:text-[40px]">Good food. Great deals. <span className="text-primary">A better tomorrow.</span></h1>
          <p className="mt-3 text-neutral-600">Join your neighbourhood food-saving community.</p>
          <img className="mt-6 max-h-72 w-full rounded-lg border border-outline-warm object-cover" src="https://images.unsplash.com/photo-1486427944299-d1955d23e34d?auto=format&fit=crop&w=900&q=85" alt="Bakery pastries"/>
          <div className="mt-5 flex flex-wrap gap-3 text-sm">
            <span className="flex gap-2 rounded-md border border-outline bg-white px-3 py-2"><Tag size={16} className="text-warning"/>Save up to 70%</span>
            <span className="flex gap-2 rounded-md border border-outline bg-white px-3 py-2"><Store size={16} className="text-primary"/>Nearby shops</span>
            <span className="flex gap-2 rounded-md border border-outline bg-white px-3 py-2"><Leaf size={16} className="text-green-700"/>Less waste</span>
          </div>
        </div>
        <p className="relative z-10 text-sm text-neutral-500">Free account. No hidden fees.</p>
      </aside>
      <section className="flex items-center px-6 py-12 md:px-12">
        <form onSubmit={submit} className="mx-auto w-full max-w-[460px]">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-primary"><ArrowLeft size={16}/>Back to Home</Link>
          <h2 className="mt-8 font-headline text-[28px] font-bold">Create your account</h2>
          <p className="mt-2 text-neutral-600">Start rescuing delicious food near you.</p>
          {error && <p role="alert" className="mt-4 rounded-md bg-error-soft p-3 text-sm text-red-800">{error}</p>}
          <label className="mt-5 block text-sm font-semibold">Full name
            <input required value={form.name} onChange={(event) => set('name', event.target.value)} className="mt-2 w-full rounded-md border border-outline px-4 py-3" placeholder="Ayesha Khan"/>
          </label>
          <label className="mt-4 block text-sm font-semibold">Phone number
            <input required value={form.phone} onChange={(event) => set('phone', event.target.value)} className="mt-2 w-full rounded-md border border-outline px-4 py-3" placeholder="+92 300 1234567"/>
          </label>
          <label className="mt-4 block text-sm font-semibold">Email address
            <input type="email" required value={form.email} onChange={(event) => set('email', event.target.value)} className="mt-2 w-full rounded-md border border-outline px-4 py-3" placeholder="you@example.com"/>
          </label>
          <label className="mt-4 block text-sm font-semibold">Password
            <div className="relative mt-2">
              <input type={showPassword ? 'text' : 'password'} required value={form.password} onChange={(event) => set('password', event.target.value)} className="w-full rounded-md border border-outline px-4 py-3 pr-12" placeholder="At least 6 characters"/>
              <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-3 text-neutral-500" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={20}/> : <Eye size={20}/>}</button>
            </div>
          </label>
          <button type="submit" disabled={loading} className="mt-6 w-full rounded-md bg-primary py-3 font-semibold text-white disabled:opacity-60">{loading ? 'Creating account...' : 'Create Account'}</button>
          <p className="mt-5 text-center text-sm text-neutral-600">Already have an account? <Link to="/login" className="font-semibold text-primary">Log in</Link></p>
        </form>
      </section>
    </main>
  )
}
