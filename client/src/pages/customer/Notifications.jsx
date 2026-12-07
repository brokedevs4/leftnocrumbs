import { useEffect, useState } from 'react'
import { Bell, CheckCheck, Package, Store } from 'lucide-react'
import Navbar from '../../components/Navbar'
import { mockNotifications } from '../../mockData'
import { apiRequest } from '../../api/client'

export default function Notifications(){
  const [notifications,setNotifications]=useState(mockNotifications)
  const [apiError,setApiError]=useState('')
  useEffect(()=>{apiRequest('/api/notifications').then(data=>{if(Array.isArray(data))setNotifications(data)}).catch(error=>setApiError(error.message||'Unable to load notifications.'))},[])
  const markAll=async()=>{
    setApiError('')
    try { await apiRequest('/api/notifications',{method:'PATCH',body:JSON.stringify({all:true})}) }
    catch(error) { setApiError(error.message||'Unable to update notifications.'); return }
    setNotifications(v=>v.map(n=>({...n,isRead:true})))
  }
  const markRead=async id=>{
    setApiError('')
    try { await apiRequest(`/api/notifications/${id}`,{method:'PATCH'}) }
    catch(error) { setApiError(error.message||'Unable to update this notification.'); return }
    setNotifications(v=>v.map(n=>n.id===id||n._id===id?{...n,isRead:true}:n))
  }
  return <div className="min-h-screen"><Navbar/><main className="bg-surface-muted min-h-[calc(100vh-76px)]"><div className="container-app py-8"><div className="flex items-end justify-between"><div><h1 className="font-headline text-[28px] md:text-[36px] font-bold">Notifications</h1><p className="mt-2 text-neutral-600">Order updates and new deals.</p></div><button onClick={markAll} className="inline-flex items-center gap-2 text-sm text-primary font-semibold"><CheckCheck size={18}/>Mark all read</button></div>{apiError&&<p role="alert" className="mt-4 rounded-md bg-error-soft p-3 text-sm text-red-800">{apiError}</p>}<div className="mt-6 rounded-lg bg-white border border-outline divide-y divide-outline">{notifications.map(n=><button key={n.id||n._id} onClick={()=>markRead(n.id||n._id)} className={`w-full p-5 flex items-start gap-4 text-left ${n.isRead?'':'bg-primary-soft/40'}`}><span className="w-10 h-10 rounded-md bg-warm-cream text-primary grid place-items-center">{n.type==='order_update'?<Package size={19}/>:n.type==='deal_alert'?<Store size={19}/>:<Bell size={19}/>}</span><div className="flex-1"><div className="flex justify-between gap-3"><b>{n.title}</b>{!n.isRead&&<span className="w-2 h-2 rounded-full bg-primary mt-2"/>}</div><p className="mt-1 text-sm text-neutral-600">{n.message}</p></div></button>)}</div></div></main></div>
}
