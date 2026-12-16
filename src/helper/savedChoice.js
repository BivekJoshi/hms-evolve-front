/** What a person chose, kept in this browser. Storage can throw (private browsing, blocked cookies): then nothing is remembered. */
export function readSaved(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

/** `null` forgets it. */
export function save(key, value) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    // Not remembered next visit; nothing else depends on it.
  }
}
