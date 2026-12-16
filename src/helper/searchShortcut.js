const IS_MAC = /Mac|iPhone|iPad/.test(navigator.platform)

/** Ctrl+K, or ⌘K on a Mac, where Ctrl+K already deletes to the end of the line. */
export const SEARCH_SHORTCUT = IS_MAC ? { label: '⌘K', aria: 'Meta+K' } : { label: 'Ctrl K', aria: 'Control+K' }

/** Whether these keys were pressed. On a Nepali keyboard the K key types another letter, so there its place counts. */
export function isSearchShortcut({ key, code, ctrlKey, metaKey, altKey, shiftKey }) {
  const isK = /^[a-z]$/i.test(key) ? key.toLowerCase() === 'k' : code === 'KeyK'
  return isK && !altKey && !shiftKey && (IS_MAC ? metaKey && !ctrlKey : ctrlKey && !metaKey)
}
