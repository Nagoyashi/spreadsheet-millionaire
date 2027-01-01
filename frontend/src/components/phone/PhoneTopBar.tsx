import type { ReactNode } from 'react'
import { Link } from 'react-router'

// Top of the main phone screens. Desktop gets the brand from the sidebar.
export default function PhoneTopBar({ children }: { children?: ReactNode }) {
  return (
    <header className="lg:hidden bg-white border-b border-gray-200 pt-[env(safe-area-inset-top)]">
      <div className="h-14 px-4 flex items-center justify-between gap-3">
        <Link to="/" className="text-lg font-bold text-gray-900 tracking-tight">
          Spreadsheet<span className="text-amber-600">Millionaire</span>
        </Link>
        {children}
      </div>
    </header>
  )
}
