// DataContext — mirrors db.js state into React so any mutation anywhere
// re-renders the whole app. Components call the bound actions here instead of
// importing db functions directly, which keeps db as the single source of truth.

import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react'
import * as db from '../lib/db'

const DataContext = createContext(null)

export function DataProvider({ children }) {
  const [snapshot, setSnapshot] = useState(() => {
    const s = db.init()
    return { ...s }
  })

  useEffect(() => {
    // Keep React state in sync with the db's pub/sub.
    const unsub = db.subscribe((s) => setSnapshot({ ...s }))
    return unsub
  }, [])

  // Derived collections (reservations carry nights/balanceDue/paymentStatus).
  const reservations = useMemo(
    () => snapshot.reservations.map(db.withDerived),
    [snapshot.reservations]
  )

  const value = useMemo(
    () => ({
      // raw collections
      properties: snapshot.properties,
      reservations,
      blockedDates: snapshot.blockedDates,
      settings: snapshot.settings,

      // lookups
      getProperty: (id) => snapshot.properties.find((p) => p.id === id) || null,
      getReservation: (id) => reservations.find((r) => r.id === id) || null,
      reservationsForProperty: (id) => reservations.filter((r) => r.propertyId === id),
      checkAvailability: db.checkAvailability,

      // property actions
      addProperty: db.addProperty,
      updateProperty: db.updateProperty,
      setPropertyStatus: db.setPropertyStatus,
      removeProperty: db.removeProperty,

      // reservation actions
      addReservation: db.addReservation,
      updateReservation: db.updateReservation,
      removeReservation: db.removeReservation,

      // blocked dates
      addBlockedDate: db.addBlockedDate,
      removeBlockedDate: db.removeBlockedDate,

      // settings
      updateSettings: db.updateSettings,

      // data management
      exportData: db.exportData,
      importData: db.importData,
      clearAllData: db.clearAllData,
      resetEverything: () => {
        const s = db.resetEverything()
        setSnapshot({ ...s })
      },
    }),
    [snapshot, reservations]
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used within <DataProvider>')
  return ctx
}

// Convenience: a stable toast-free action runner that surfaces db errors.
export function useAction() {
  return useCallback(async (fn) => {
    try {
      return { ok: true, result: await fn() }
    } catch (err) {
      return { ok: false, error: err?.message || 'Something went wrong.' }
    }
  }, [])
}
