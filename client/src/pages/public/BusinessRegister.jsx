import { useState } from 'react'
import { ArrowLeft, MapPin, Wallet, Sparkles, Croissant } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { authApi } from '../../api/client'

export default function BusinessRegister(){
  const [form,setForm]=useState({shopName:'',ownerName:'',email:'',phone:'',category:'Bakery',address:'',password:''});const [error,setError]=useState('');const [fieldErrors,setFieldErrors]=useState({});const [loading,setLoading]=useState(false)
  const {login}=useAuth();const navigate=useNavigate()
  const set=(key,value)=>{setForm(v=>({...v,[key]:value}));setFieldErrors(current=>({...current,[key]:''}))}
  const submit=async e=>{
    e.preventDefault()
    setError('')
    const nextFieldErrors={}
    if(!form.phone.trim())nextFieldErrors.phone='Phone number is required.'
    if(!form.address.trim())nextFieldErrors.address='Shop address is required.'
    setFieldErrors(nextFieldErrors)
    if(!form.shopName.trim()||!form.ownerName.trim()||!form.email.trim()||form.password.length<6||Object.keys(nextFieldErrors).length){
      setError('Complete all required fields and use a password of at least 6 characters.')
      return
    }
    setLoading(true)
    try {
      const result=await authApi.businessRegister(form)
      login(result?.user||{id:'b1',name:form.shopName,email:form.email,role:'business',businessProfile:{shopName:form.shopName}},result?.token)
      navigate('/business/dashboard')
    } catch (requestError) {
      setError(requestError.message||'Unable to register your business.')
    } finally {
      setLoading(false)
    }
  }
  return <main className="min-h-screen grid md:grid-cols-[40%_60%]"><aside className="relative bg-warm-cream border-r border-outline-warm p-8 lg:p-12 flex flex-col justify-between overflow-hidden"><div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-primary-soft"/><Link to="/" className="relative z-10 flex items-center gap-2"><span className="w-10 h-10 rounded-md bg-primary text-white grid place-items-center"><Croissant size={20}/></span><b className="font-headline">LEFT NO CRUMBS</b></Link><div className="relative z-10"><h1 className="font-headline text-[32px] lg:text-[40px] font-bold">Turn Leftovers Into <span className="text-primary">Opportunity.</span></h1><p className="mt-3 text-neutral-600">Recover value from surplus food and reach nearby customers.</p><img className="mt-6 rounded-lg w-full max-h-72 object-cover" src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=85" alt="Bakery counter"/><div className="mt-5 flex flex-wrap gap-3 text-sm"><span className="px-3 py-2 rounded-md bg-white border flex gap-2"><Wallet size={16}/>Recover revenue</span><span className="px-3 py-2 rounded-md bg-white border flex gap-2"><MapPin size={16}/>Reach customers</span><span className="px-3 py-2 rounded-md bg-white border flex gap-2"><Sparkles size={16}/>Less waste</span></div></div><p className="relative z-10 text-sm text-neutral-500">Join the food-saving movement.</p></aside>
  <section className="flex items-center px-6 py-10 md:px-12"><form onSubmit={submit} className="w-full max-w-[560px] mx-auto"><Link to="/" className="inline-flex items-center gap-2 text-sm text-neutral-500"><ArrowLeft size={16}/>Back to Home</Link><h2 className="mt-6 font-headline text-[28px] font-bold">Register your business</h2><p className="mt-2 text-neutral-600">Create a shop profile and start posting food listings.</p>{error&&<p role="alert" className="mt-4 bg-error-soft text-red-800 rounded-md p-3 text-sm">{error}</p>}<div className="mt-5 grid sm:grid-cols-2 gap-4">{[['shopName','Shop name','Butter & Crumb'],['ownerName','Owner name','Adeel Ahmed'],['phone','Phone number','+92 300 1234567'],['email','Email address','shop@example.com']].map(([key,label,placeholder])=><label key={key} className="text-sm font-semibold">{label}<input type={key==='email'?'email':'text'} value={form[key]} onChange={e=>set(key,e.target.value)} aria-invalid={Boolean(fieldErrors[key])} aria-describedby={fieldErrors[key]?`${key}-error`:undefined} className={`mt-2 w-full rounded-md border px-4 py-3 ${fieldErrors[key]?'border-error':'border-outline'}`} placeholder={placeholder}/>{fieldErrors[key]&&<span id={`${key}-error`} className="mt-1 block text-sm text-error">{fieldErrors[key]}</span>}</label>)}</div><div className="mt-4 grid sm:grid-cols-2 gap-4"><label className="text-sm font-semibold">Category<select value={form.category} onChange={e=>set('category',e.target.value)} className="mt-2 w-full rounded-md border border-outline px-4 py-3"><option>Bakery</option><option>Sweet Shop</option><option>Restaurant</option><option>Cafe</option><option>Other</option></select></label><label className="text-sm font-semibold">Password<input type="password" value={form.password} onChange={e=>set('password',e.target.value)} className="mt-2 w-full rounded-md border border-outline px-4 py-3"/></label></div><label className="block mt-4 text-sm font-semibold">Shop address<input value={form.address} onChange={e=>set('address',e.target.value)} aria-invalid={Boolean(fieldErrors.address)} aria-describedby={fieldErrors.address?'address-error':undefined} className={`mt-2 w-full rounded-md border px-4 py-3 ${fieldErrors.address?'border-error':'border-outline'}`} placeholder="Gulberg III, Lahore"/>{fieldErrors.address&&<span id="address-error" className="mt-1 block text-sm text-error">{fieldErrors.address}</span>}</label><button disabled={loading} className="mt-6 w-full rounded-md bg-primary py-3 text-white font-semibold">{loading?'Creating shop...':'Register Business'}</button><p className="mt-5 text-center text-sm">Already registered? <Link to="/business/login" className="text-primary font-semibold">Log in</Link></p></form></section></main>
}
