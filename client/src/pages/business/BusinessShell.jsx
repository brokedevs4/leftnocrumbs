import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Menu } from 'lucide-react'
import BusinessSidebar from '../../components/BusinessSidebar'

export default function BusinessShell(){
  const [sidebarOpen, setSidebarOpen] = useState(false)
  return (
    <div className="flex min-h-screen bg-[#F3F0EF]">
      {sidebarOpen && <button className="fixed inset-0 z-40 bg-charcoal/50 lg:hidden" aria-label="Close business navigation" onClick={() => setSidebarOpen(false)}/>}
      <BusinessSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)}/>
      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-outline bg-white px-4 font-headline font-bold lg:hidden">
          <button type="button" onClick={() => setSidebarOpen(true)} className="grid h-10 w-10 place-items-center rounded-md border border-outline" aria-label="Open business navigation"><Menu size={20}/></button>
          LEFT NO CRUMBS · BUSINESS
        </header>
        <Outlet/>
      </main>
    </div>
  )
}
