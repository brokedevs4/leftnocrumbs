import { useState } from 'react'
import { ArrowLeft, ClipboardList, Croissant, Eye, EyeOff, Leaf, ShoppingBag } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { authApi } from '../../api/client'
import { useAuth } from '../../context/AuthContext'

export default function BusinessLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [forgot, setForgot] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [resetSent, setResetSent] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const rawFrom = location.state?.from
  const returnTo = typeof rawFrom === 'string'
    ? rawFrom
    : rawFrom?.pathname
      ? `${rawFrom.pathname}${rawFrom.search || ''}`
      : '/business/dashboard'

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setResetSent(false)

    const trimmedEmail = email.trim()
    if (!trimmedEmail) {
      setError('Enter your business email address.')
      return
    }

    if (forgot) {
      setLoading(true)
      try {
        await authApi.forgotPassword({ email: trimmedEmail })
        setResetSent(true)
      } catch (requestError) {
        setError(requestError.message || 'Unable to send password reset instructions.')
      } finally {
        setLoading(false)
      }
      return
    }

    if (password.length < 6) {
      setError('Enter a password of at least 6 characters.')
      return
    }

    setLoading(true)
    try {
      const result = await authApi.login({ email: trimmedEmail, password, role: 'business' })
      if (!result?.token || !result?.user) {
        throw new Error('Server returned an incomplete login response.')
      }
      login(result.user, result.token)
      navigate(returnTo, { replace: true })
    } catch (requestError) {
      setError(requestError.message || 'Unable to log in.')
    } finally {
      setLoading(false)
    }
  }

  const toggleForgot = () => {
    setError('')
    setResetSent(false)
    setForgot((current) => !current)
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
          <h1 className="font-headline text-[32px] font-bold lg:text-[40px]">Welcome Back, <span className="text-primary">Business Partner!</span></h1>
          <p className="mt-3 max-w-md text-neutral-600">Manage listings, track incoming orders, and recover revenue from surplus food.</p>
          <img className="mt-6 max-h-72 w-full rounded-lg object-cover" src="https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=85" alt="Bakery owner at counter"/>
          <div className="mt-5 flex flex-wrap gap-3 text-sm">
            <span className="flex gap-2 rounded-md border bg-white px-3 py-2"><ClipboardList size={16}/>Listings</span>
            <span className="flex gap-2 rounded-md border bg-white px-3 py-2"><ShoppingBag size={16}/>Orders</span>
            <span className="flex gap-2 rounded-md border bg-white px-3 py-2"><Leaf size={16}/>Less waste</span>
          </div>
        </div>
        <p className="relative z-10 text-sm text-neutral-500">Your business dashboard is waiting.</p>
      </aside>
      <section className="flex items-center px-6 py-12 md:px-12">
        <form onSubmit={submit} className="mx-auto w-full max-w-[460px]">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowLeft size={16}/>Back to Home</Link>
          <h2 className="mt-8 font-headline text-[28px] font-bold">{forgot ? 'Reset your password' : 'Business log in'}</h2>
          <p className="mt-2 text-neutral-600">{forgot ? 'Enter your business email and we will send reset instructions.' : 'Sign in to manage your shop.'}</p>
          {error && <p role="alert" className="mt-4 rounded-md bg-error-soft p-3 text-sm text-red-800">{error}</p>}
          {resetSent && <p role="status" className="mt-4 rounded-md bg-success-soft p-3 text-sm text-green-800">If an account exists for this email, password reset instructions have been sent.</p>}
          <label className="mt-6 block text-sm font-semibold">Business email
            <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-md border border-outline px-4 py-3" placeholder="shop@example.com"/>
          </label>
          {!forgot && <label className="mt-4 block text-sm font-semibold">Password
            <div className="relative mt-2">
              <input type={showPassword ? 'text' : 'password'} required value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-md border border-outline px-4 py-3 pr-12"/>
              <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-3 text-neutral-500" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={20}/> : <Eye size={20}/>}</button>
            </div>
          </label>}
          <button type="button" onClick={toggleForgot} className="mt-3 text-sm font-semibold text-primary">{forgot ? 'Back to business login' : 'Forgot password?'}</button>
          <button type="submit" disabled={loading} className="mt-6 w-full rounded-md bg-primary py-3 font-semibold text-white disabled:opacity-60">{loading ? (forgot ? 'Sending...' : 'Logging in...') : (forgot ? 'Send reset instructions' : 'Log In')}</button>
          {!forgot && <p className="mt-5 text-center text-sm">New business? <Link to="/business/register" className="font-semibold text-primary">Register your shop</Link></p>}
        </form>
      </section>
    </main>
  )
}
