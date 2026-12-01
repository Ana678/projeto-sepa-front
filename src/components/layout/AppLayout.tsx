import { Outlet } from '@tanstack/react-router'
import { useState } from 'react'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

export function AppLayout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  return (
    <div className="flex min-h-screen">
      <Sidebar open={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenMenu={() => setIsMenuOpen(true)} />
        <main className="mx-auto w-full max-w-480 flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-12 lg:py-10 xl:px-16">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
