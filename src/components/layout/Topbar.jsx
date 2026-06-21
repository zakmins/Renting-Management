import { useState, useRef, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Home, Moon, Sun, Settings as SettingsIcon, Plus } from 'lucide-react'
import { useTheme } from '../../hooks/useTheme'
import { useData } from '../../context/DataContext'
import { NAV_ITEMS } from './nav'

function pageTitle(pathname) {
  if (pathname === '/') return 'Dashboard'
  const match = NAV_ITEMS.find((i) => i.to !== '/' && pathname.startsWith(i.to))
  if (match) return match.label
  if (pathname.startsWith('/properties/')) return 'Property'
  if (pathname.startsWith('/invoice/')) return 'Invoice'
  return 'Cozy Stays'
}

export default function Topbar({ onNewReservation }) {
  const { theme, toggleTheme } = useTheme()
  const { settings } = useData()
  const location = useLocation()
  const title = pageTitle(location.pathname)

  return (
    <header className="sticky top-0 z-30 border-b border-cream-200 dark:border-night-200 bg-cream-100/85 dark:bg-night-500/85 backdrop-blur theme-transition">
      <div className="flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 h-16 lg:h-20">
        {/* Mobile brand / page title */}
        <div className="flex items-center gap-3 min-w-0">
          <Link to="/" className="lg:hidden grid place-items-center h-9 w-9 rounded-xl bg-clay-500 text-cream-50 shrink-0">
            <Home className="h-5 w-5" />
          </Link>
          <div className="min-w-0">
            <h1 className="font-serif text-xl lg:text-2xl font-bold text-brown-900 dark:text-cream-100 truncate">
              {title}
            </h1>
            <p className="hidden lg:block text-sm text-brown-400 dark:text-brown-100">
              {settings.ownerName ? `Welcome back, ${settings.ownerName.split(' ')[0]}` : 'Welcome back'} ·{' '}
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="grid place-items-center h-10 w-10 rounded-xl text-brown-500 hover:bg-cream-200 dark:text-brown-100 dark:hover:bg-night-200 transition-colors"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <Link
            to="/settings"
            className="lg:hidden grid place-items-center h-10 w-10 rounded-xl text-brown-500 hover:bg-cream-200 dark:text-brown-100 dark:hover:bg-night-200 transition-colors"
            aria-label="Settings"
          >
            <SettingsIcon className="h-5 w-5" />
          </Link>
          <button onClick={onNewReservation} className="btn-primary btn-md whitespace-nowrap">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">New booking</span>
            <span className="sm:hidden">Book</span>
          </button>
        </div>
      </div>
    </header>
  )
}
