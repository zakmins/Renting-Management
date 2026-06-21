import { Routes, Route } from 'react-router-dom'
import { useTheme } from './hooks/useTheme'
import Layout from './components/layout/Layout'
import Dashboard from './pages/Dashboard'
import Properties from './pages/Properties'
import PropertyDetail from './pages/PropertyDetail'
import Calendar from './pages/Calendar'
import Reservations from './pages/Reservations'
import Guests from './pages/Guests'
import Finances from './pages/Finances'
import Settings from './pages/Settings'
import Invoice from './pages/Invoice'
import NotFound from './pages/NotFound'

export default function App() {
  // Applies light/dark class from settings on mount + whenever it changes.
  useTheme()

  return (
    <Routes>
      {/* Invoice is a full-bleed printable page, outside the app shell. */}
      <Route path="/invoice/:id" element={<Invoice />} />

      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="/properties" element={<Properties />} />
        <Route path="/properties/:id" element={<PropertyDetail />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/reservations" element={<Reservations />} />
        <Route path="/guests" element={<Guests />} />
        <Route path="/finances" element={<Finances />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
