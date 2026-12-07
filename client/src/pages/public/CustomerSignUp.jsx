import { useState } from 'react'
import { Croissant, Leaf, Store, Tag, ArrowLeft } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { authApi } from '../../api/client'

export default function CustomerSignUp() {
  const [form,setForm]=useState({name:'',phone:'',email:'',password:''})
  const [error,setError]=useState('')
  const [loading,setLoading]=useState(false)
  const {login}=useAuth();const navigate=useNavigate()
  const submit=async e=>{
    e.preventDefault();setError('')
    if(!form.name||!form.email||form.password.length<6||form.phone.length<10){setError('Complete all fields with a valid phone number and password.');return}
    setLoading(true)
    try {
      const result=await authApi.customerRegister(form)
      login(result?.user||{id:'c1',name:form.name,email:form.email,phone:form.phone,role:'customer'},result?.token)
      navigate('/explore')
    } catch (requestError) {
      setError(requestError.message||'Unable to create your account.')
    } finally {
      setLoading(false)
    }
  }
  const set=(key,value)=>setForm(v=>({...v,[key]:value}))
  return (
    <main className="min-h-screen grid md:grid-cols-[40%_60%]">
      <aside className="relative bg-warm-cream border-b md:border-b-0 md:border-r border-outline-warm p-6 md:p-10 flex flex-col justify-between overflow-hidden">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-primary-soft"/><div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-sunny-yellow/40"/>
        <Link to="/" className="relative z-10 flex items-center gap-2"><span className="w-10 h-10 rounded-md bg-primary text-white grid place-items-center"><Croissant size={20}/></span><span><b className="font-headline block leading-none">LEFT NO CRUMBS</b><small className="text-neutral-500">Good food. Less waste.</small></span></Link>
        <div className="relative z-10 my-8"><h1 className="font-headline text-[32px] lg:text-[40px] font-bold">Good food. Great deals. <span className="text-primary">A better tomorrow.</span></h1><p className="mt-3 text-neutral-600">Join your neighbourhood food-saving community.</p><img className="mt-6 w-full max-h-72 object-cover rounded-lg border border-outline-warm" src="https://images.unsplash.com/photo-1486427944299-d1955d23e34d?auto=format&fit=crop&w=900&q=85" alt="Bakery pastries"/><div className="mt-5 flex flex-wrap gap-3 text-sm"><span className="px-3 py-2 rounded-md bg-white border border-outline flex gap-2"><Tag size={16} className="text-warning"/>Save up to 70%</span><span className="px-3 py-2 rounded-md bg-white border border-outline flex gap-2"><Store size={16} className="text-primary"/>Nearby shops</span><span className="px-3 py-2 rounded-md bg-white border border-outline flex gap-2"><Leaf size={16} className="text-green-700"/>Less waste</span></div></div>
        <p className="relative z-10 text-sm text-neutral-500">Free account. No hidden fees.</p>
      </aside>
      <section className="flex items-center px-6 py-12 md:px-12"><form onSubmit={submit} className="w-full max-w-[460px] mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-primary"><ArrowLeft size={16}/>Back to Home</Link><h2 className="mt-8 font-headline text-[28px] font-bold">Create your account</h2><p className="mt-2 text-neutral-600">Start rescuing delicious food near you.</p>
        {error&&<p role="alert" className="mt-4 rounded-md bg-error-soft text-red-800 p-3 text-sm">{error}</p>}
        <label className="block mt-5 text-sm font-semibold">Full name<input value={form.name} onChange={e=>set('name',e.target.value)} className="mt-2 w-full rounded-md border border-outline px-4 py-3" placeholder="Ayesha Khan"/></label>
        <label className="block mt-4 text-sm font-semibold">Phone number<input value={form.phone} onChange={e=>set('phone',e.target.value)} className="mt-2 w-full rounded-md border border-outline px-4 py-3" placeholder="+92 300 1234567"/></label>
        <label className="block mt-4 text-sm font-semibold">Email address<input type="email" value={form.email} onChange={e=>set('email',e.target.value)} className="mt-2 w-full rounded-md border border-outline px-4 py-3" placeholder="you@example.com"/></label>
        <label className="block mt-4 text-sm font-semibold">Password<input type="password" value={form.password} onChange={e=>set('password',e.target.value)} className="mt-2 w-full rounded-md border border-outline px-4 py-3" placeholder="At least 6 characters"/></label>
        <button disabled={loading} className="mt-6 w-full rounded-md bg-primary py-3 text-white font-semibold disabled:opacity-60">{loading?'Creating account...':'Create Account'}</button>
        <p className="mt-5 text-center text-sm text-neutral-600">Already have an account? <Link to="/login" className="text-primary font-semibold">Log in</Link></p>
      </form></section>
    </main>
  )
}
