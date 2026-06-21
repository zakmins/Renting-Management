// ModalContext — lets any page open the shared Reservation / Property / Block
// editors without prop-drilling. The Layout renders the actual modals and
// provides these openers.

import { createContext, useContext, useState, useCallback, useMemo } from 'react'

const ModalContext = createContext(null)

export function ModalStateProvider({ children, render }) {
  const [reservation, setReservation] = useState(null) // { id } | { prefill } | null
  const [property, setProperty] = useState(null) // { id } | {} | null
  const [block, setBlock] = useState(null) // { prefill } | null

  const openReservation = useCallback((opts = {}) => setReservation(opts), [])
  const openProperty = useCallback((opts = {}) => setProperty(opts), [])
  const openBlock = useCallback((opts = {}) => setBlock(opts), [])
  const closeAll = useCallback(() => {
    setReservation(null)
    setProperty(null)
    setBlock(null)
  }, [])

  const api = useMemo(
    () => ({ openReservation, openProperty, openBlock, closeReservation: () => setReservation(null), closeProperty: () => setProperty(null), closeBlock: () => setBlock(null) }),
    [openReservation, openProperty, openBlock]
  )

  return (
    <ModalContext.Provider value={api}>
      {children}
      {render({ reservation, property, block, closeAll, setReservation, setProperty, setBlock })}
    </ModalContext.Provider>
  )
}

export function useModals() {
  const ctx = useContext(ModalContext)
  if (!ctx) throw new Error('useModals must be used within ModalStateProvider')
  return ctx
}
