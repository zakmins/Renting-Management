import {
  LayoutDashboard,
  Home,
  CalendarDays,
  BookOpen,
  Users,
  Wallet,
  Settings,
} from 'lucide-react'

export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/properties', label: 'Properties', icon: Home },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/reservations', label: 'Reservations', icon: BookOpen },
  { to: '/guests', label: 'Guests', icon: Users },
  { to: '/finances', label: 'Finances', icon: Wallet },
  { to: '/settings', label: 'Settings', icon: Settings },
]

// Items shown on the mobile bottom bar (most-used). Settings lives in the
// topbar menu on mobile to keep the bar to 5 thumb-friendly targets.
export const MOBILE_NAV_ITEMS = NAV_ITEMS.filter((i) =>
  ['/', '/properties', '/calendar', '/reservations', '/finances'].includes(i.to)
)
