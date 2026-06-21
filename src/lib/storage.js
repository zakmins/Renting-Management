// storage.js — the ONLY module in the app allowed to touch window.localStorage.
// Everything else (db.js, hooks) goes through these functions, so swapping the
// persistence layer later means changing one file.

const PREFIX = 'cozystays:'

/** Read & JSON-parse a key. Returns `fallback` if missing or corrupt. */
export function read(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(PREFIX + key)
    if (raw === null || raw === undefined) return fallback
    return JSON.parse(raw)
  } catch (err) {
    console.warn(`[storage] failed to read "${key}":`, err)
    return fallback
  }
}

/** JSON-stringify & persist a value. Returns true on success. */
export function write(key, value) {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value))
    return true
  } catch (err) {
    // Most commonly QuotaExceededError — usually a huge base64 cover photo.
    console.error(`[storage] failed to write "${key}":`, err)
    if (err && err.name === 'QuotaExceededError') {
      throw new Error(
        'Storage is full. This usually happens when property photos are very large. ' +
          'Try smaller images or remove some, then save again.'
      )
    }
    return false
  }
}

/** Remove a single key. */
export function remove(key) {
  try {
    window.localStorage.removeItem(PREFIX + key)
  } catch (err) {
    console.warn(`[storage] failed to remove "${key}":`, err)
  }
}

/** Wipe every key this app owns (leaves other sites' data untouched). */
export function clearAll() {
  try {
    const keys = []
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i)
      if (k && k.startsWith(PREFIX)) keys.push(k)
    }
    keys.forEach((k) => window.localStorage.removeItem(k))
  } catch (err) {
    console.warn('[storage] failed to clear all:', err)
  }
}

/** Rough estimate of bytes used by this app's keys (for the Settings page). */
export function estimateBytes() {
  let total = 0
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i)
      if (k && k.startsWith(PREFIX)) {
        const v = window.localStorage.getItem(k) || ''
        total += k.length + v.length
      }
    }
  } catch {
    /* ignore */
  }
  // localStorage stores UTF-16 — roughly 2 bytes per char.
  return total * 2
}
