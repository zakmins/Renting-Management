import { NavLink } from 'react-router-dom'
import { Home } from 'lucide-react'
import { NAV_ITEMS } from './nav'
import { useData } from '../../context/DataContext'

export default function Sidebar() {
  const { settings } = useData()

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 xl:w-72 shrink-0 h-screen sticky top-0 border-r border-cream-200 dark:border-night-200 bg-cream-50/70 dark:bg-night-400/50 backdrop-blur theme-transition">
      <div className="flex items-center gap-3 px-6 h-20">
        <div className="grid place-items-center h-10 w-10 rounded-2xl bg-clay-500 text-cream-50 shadow-cozy-sm">
          <Home className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="font-serif text-lg font-bold leading-tight text-brown-900 dark:text-cream-100 truncate">
            {settings.businessName || 'Cozy Stays'}
          </p>
          <p className="text-xs text-brown-400 dark:text-brown-100">Rental manager</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-clay-500 text-cream-50 shadow-cozy-sm'
                  : 'text-brown-600 hover:bg-cream-200 dark:text-brown-100 dark:hover:bg-night-200'
              }`
            }
          >
            <item.icon className="h-5 w-5 shrink-0" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="px-6 py-4 border-t border-cream-200 dark:border-night-200">
        <p className="text-xs text-brown-400 dark:text-brown-100 leading-relaxed">
          Your data is saved in this browser only.{' '}
          <span className="text-clay-500 font-semibold">Back it up</span> from Settings.
        </p>
      </div>
    </aside>
  )
}
