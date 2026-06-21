import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import BottomNav from './BottomNav'
import Topbar from './Topbar'
import { ModalStateProvider, useModals } from '../../context/ModalContext'
import ReservationForm from '../forms/ReservationForm'
import PropertyForm from '../forms/PropertyForm'
import BlockForm from '../forms/BlockForm'

function Shell() {
  const { openReservation } = useModals()
  return (
    <div className="min-h-screen flex bg-cream-100 dark:bg-night-500 theme-transition">
      <Sidebar />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar onNewReservation={() => openReservation({})} />
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-28 lg:pb-10 max-w-[1400px] w-full mx-auto">
          <Outlet />
        </main>
        <BottomNav />
      </div>
    </div>
  )
}

export default function Layout() {
  return (
    <ModalStateProvider
      render={({ reservation, property, block, setReservation, setProperty, setBlock }) => (
        <>
          {reservation && (
            <ReservationForm
              open
              onClose={() => setReservation(null)}
              reservationId={reservation.id}
              prefill={reservation.prefill}
            />
          )}
          {property && (
            <PropertyForm open onClose={() => setProperty(null)} propertyId={property.id} />
          )}
          {block && <BlockForm open onClose={() => setBlock(null)} prefill={block.prefill} />}
        </>
      )}
    >
      <Shell />
    </ModalStateProvider>
  )
}
