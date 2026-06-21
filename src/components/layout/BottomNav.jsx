import { NavLink } from 'react-router-dom'
import { MOBILE_NAV_ITEMS } from './nav'

export default function BottomNav() {
  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-cream-200 dark:border-night-200 bg-card/95 dark:bg-night-300/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
      <div className="grid grid-cols-5">
        {MOBILE_NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-semibold transition-colors ${
                isActive ? 'text-clay-500' : 'text-brown-400 dark:text-brown-100'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`grid place-items-center h-9 w-9 rounded-xl transition-colors ${
                    isActive ? 'bg-clay-100 dark:bg-clay-800/40' : ''
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                </span>
                {item.label}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
