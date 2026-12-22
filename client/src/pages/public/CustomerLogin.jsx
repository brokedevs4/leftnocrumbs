import { useState } from 'react'
import { ArrowLeft, Croissant, Eye, EyeOff, Leaf, MapPin, Tag } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { authApi } from '../../api/client'
import { useAuth } from '../../context/AuthContext'

export default function CustomerLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [resetSent, setResetSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [forgot, setForgot] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const rawFrom = location.state?.from
  const returnTo = typeof rawFrom === 'string'
    ? rawFrom
    : rawFrom?.pathname
      ? `${rawFrom.pathname}${rawFrom.search || ''}`
      : '/explore'

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setResetSent(false)

    const trimmedEmail = email.trim()
    if (!trimmedEmail) {
      setError('Enter your email address.')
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
      setError('Enter a valid email and password of at least 6 characters.')
      return
    }

    setLoading(true)
    try {
      const result = await authApi.login({ email: trimmedEmail, password, role: 'customer' })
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
      <aside className="relative flex flex-col justify-between overflow-hidden border-b border-outline-warm bg-warm-cream p-6 md:border-b-0 md:border-r md:p-10">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary-soft"/>
        <Link to="/" className="relative z-10 flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-md bg-primary text-white"><Croissant size={20}/></span>
          <span><b className="block font-headline leading-none">LEFT NO CRUMBS</b><small className="text-neutral-500">Good food. Less waste.</small></span>
        </Link>
        <div className="relative z-10 my-8">
          <h1 className="font-headline text-[32px] font-bold lg:text-[40px]">Welcome Back, <span className="text-primary">Food Saver!</span></h1>
          <p className="mt-3 max-w-md text-neutral-600">Your next delicious deal is just a few clicks away.</p>
          <img className="mt-6 max-h-72 w-full rounded-lg border border-outline-warm object-cover" src="https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=85" alt="Fresh bakery pastries"/>
          <div className="mt-5 flex flex-wrap gap-3 text-sm">
            <span className="flex gap-2 rounded-md border border-outline bg-white px-3 py-2"><MapPin size={16} className="text-primary"/>Nearby deals</span>
            <span className="flex gap-2 rounded-md border border-outline bg-white px-3 py-2"><Tag size={16} className="text-warning"/>Save up to 70%</span>
            <span className="flex gap-2 rounded-md border border-outline bg-white px-3 py-2"><Leaf size={16} className="text-green-700"/>Reduce waste</span>
          </div>
        </div>
        <p className="relative z-10 text-sm text-neutral-500">Fresh surplus boxes from local bakeries & sweet shops every evening.</p>
      </aside>
      <section className="flex items-center px-6 py-12 md:px-12">
        <form onSubmit={submit} className="mx-auto w-full max-w-[460px]">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-primary"><ArrowLeft size={16}/>Back to Home</Link>
          <h2 className="mt-8 font-headline text-[28px] font-bold">{forgot ? 'Reset your password' : 'Log in'}</h2>
          <p className="mt-2 text-neutral-600">{forgot ? 'Enter your email and we will send a reset link.' : 'Welcome back. Continue saving good food.'}</p>
          {error && <p role="alert" className="mt-4 rounded-md bg-error-soft p-3 text-sm text-red-800">{error}</p>}
          {resetSent && <p role="status" className="mt-4 rounded-md bg-success-soft p-3 text-sm text-green-800">If an account exists for this email, password reset instructions have been sent.</p>}
          <label className="mt-6 block text-sm font-semibold">Email address
            <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-md border border-outline px-4 py-3" placeholder="you@example.com"/>
          </label>
          {!forgot && <label className="mt-4 block text-sm font-semibold">Password
            <div className="relative mt-2">
              <input type={showPassword ? 'text' : 'password'} required value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-md border border-outline px-4 py-3 pr-12" placeholder="At least 6 characters"/>
              <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-3 text-neutral-500" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={20}/> : <Eye size={20}/>}</button>
            </div>
          </label>}
          <button type="button" onClick={toggleForgot} className="mt-3 text-sm font-semibold text-primary">{forgot ? 'Back to login' : 'Forgot password?'}</button>
          <button type="submit" disabled={loading} className="mt-6 w-full rounded-md bg-primary py-3 font-semibold text-white disabled:opacity-60">{loading ? (forgot ? 'Sending...' : 'Logging in...') : (forgot ? 'Send reset link' : 'Log In')}</button>
          {!forgot && <p className="mt-5 text-center text-sm text-neutral-600">New here? <Link to="/signup" className="font-semibold text-primary">Create an account</Link></p>}
        </form>
      </section>
    </main>
  )
}
