// useLocalStorage — a small reactive hook over storage.js. Used for UI prefs
// that aren't part of the core data model (e.g. last-selected property on the
// calendar). Core data goes through db.js / DataContext instead.

import { useCallback, useEffect, useState } from 'react'
import * as storage from '../lib/storage'

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => storage.read(key, initialValue))

  const set = useCallback(
    (next) => {
      setValue((prev) => {
        const resolved = typeof next === 'function' ? next(prev) : next
        storage.write(key, resolved)
        return resolved
      })
    },
    [key]
  )

  // Sync across tabs/windows.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === `cozystays:${key}`) {
        setValue(storage.read(key, initialValue))
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return [value, set]
}
