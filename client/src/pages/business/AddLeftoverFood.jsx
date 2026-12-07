import { useMemo, useState } from 'react'
import { Upload, CheckCircle } from 'lucide-react'
import DealCard from '../../components/DealCard'
import { apiRequest } from '../../api/client'

export default function AddLeftoverFood(){
  const [form,setForm]=useState({title:'Assorted Bakery Surprise Bag',category:'Bakery & Pastries',description:'Fresh pastries and bread from today’s bake.',originalPrice:'600',discountedPrice:'250',quantity:'6',pickupDeadline:'22:30',imageUrl:'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80'})
  const [saved,setSaved]=useState(false)
  const [apiError,setApiError]=useState('')
  const [errors,setErrors]=useState({})
  const set=(key,value)=>{setForm(v=>({...v,[key]:value}));setErrors(current=>({...current,[key]:''}));setSaved(false);setApiError('')}
  const originalPrice=Number(form.originalPrice)
  const discountedPrice=Number(form.discountedPrice)
  const quantity=Number(form.quantity)
  const discountPercent=originalPrice>0&&discountedPrice>0&&discountedPrice<originalPrice
    ? Math.round((1-discountedPrice/originalPrice)*100)
    : 0
  const preview=useMemo(()=>({...form,id:'preview',businessName:'Sweet Crumbs Bakery',area:'Gulberg',distance:'0.6 km',rating:4.8,originalPrice:Number(form.originalPrice)||0,discountedPrice:Number(form.discountedPrice)||0,discountPercent,pickupDeadline:form.pickupDeadline,quantity:Number(form.quantity)||0}),[form,discountPercent])
  const submit=async e=>{
    e.preventDefault()
    const nextErrors={}
    if(!form.title.trim())nextErrors.title='Enter a listing title.'
    if(!Number.isFinite(originalPrice)||originalPrice<=0)nextErrors.originalPrice='Original price must be greater than Rs. 0.'
    if(!Number.isFinite(discountedPrice)||discountedPrice<=0)nextErrors.discountedPrice='Selling price must be greater than Rs. 0.'
    else if(Number.isFinite(originalPrice)&&originalPrice>0&&discountedPrice>=originalPrice)nextErrors.discountedPrice='Selling price must be less than the original price.'
    if(!Number.isFinite(quantity)||quantity<1)nextErrors.quantity='Available quantity must be at least 1.'
    setErrors(nextErrors)
    if(Object.keys(nextErrors).length)return
    setApiError('')
    try {
      await apiRequest('/api/listings',{method:'POST',body:JSON.stringify(form)})
      setSaved(true)
    } catch (error) {
      setApiError(error.message || 'Unable to publish this listing.')
    }
  }
  const fields=[['title','Listing title','text'],['originalPrice','Original price','number'],['discountedPrice','Selling price','number'],['quantity','Available quantity','number'],['pickupDeadline','Pickup deadline','time']]
  return <div className="p-5 md:p-8"><h1 className="font-headline text-[28px] font-bold">Add Leftover Food</h1><p className="text-neutral-600">Create a listing customers can reserve.</p>{saved&&<p className="mt-4 flex gap-2 items-center rounded-md bg-success-soft text-green-800 p-3"><CheckCircle size={18}/>Listing published successfully.</p>}{apiError&&<p role="alert" className="mt-4 rounded-md bg-error-soft p-3 text-sm text-red-800">{apiError}</p>}<div className="mt-6 grid lg:grid-cols-[1fr_360px] gap-6"><form noValidate onSubmit={submit} className="rounded-lg bg-white border border-outline p-6"><div className="grid md:grid-cols-2 gap-4">{fields.map(([key,label,type])=><label key={key} className="text-sm font-semibold">{label}<input type={type} min={key==='quantity'?'1':type==='number'?'0.01':undefined} step={key==='quantity'?'1':type==='number'?'0.01':undefined} value={form[key]} onChange={e=>set(key,e.target.value)} aria-invalid={Boolean(errors[key])} aria-describedby={errors[key]?`${key}-error`:undefined} className={`mt-2 w-full rounded-md border px-4 py-3 ${errors[key]?'border-error':'border-outline'}`}/>{errors[key]&&<span id={`${key}-error`} className="mt-1 block text-sm text-error" role="alert">{errors[key]}</span>}</label>)}</div><label className="block mt-4 text-sm font-semibold">Category<select value={form.category} onChange={e=>set('category',e.target.value)} className="mt-2 w-full rounded-md border border-outline px-4 py-3"><option>Bakery & Pastries</option><option>Sweets & Mithai</option><option>Meals & Savoury</option><option>Beverages</option><option>Surprise Bag</option></select></label><label className="block mt-4 text-sm font-semibold">Description<textarea value={form.description} onChange={e=>set('description',e.target.value)} rows="4" className="mt-2 w-full rounded-md border border-outline px-4 py-3"/></label><label className="mt-4 flex items-center gap-3 rounded-md border border-dashed border-outline p-4 text-sm font-semibold"><Upload size={18}/>Upload listing image<input type="file" accept="image/*" className="hidden"/></label><button className="mt-6 w-full rounded-md bg-primary py-3 text-white font-semibold">Publish Listing</button></form><div><h2 className="mb-3 font-headline font-bold">Live Preview</h2><DealCard deal={preview}/></div></div></div>
}
