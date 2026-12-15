import { useEffect } from 'react'
import { useBlocker } from 'react-router'

/**
 * Ask before leaving with unsaved work. Closing or reloading the tab gets the
 * browser's own question; going to another page is held until the returned
 * blocker's `proceed()` or `reset()` is called.
 */
export function useUnsavedChanges(hasChanges) {
  useEffect(() => {
    if (!hasChanges) return undefined
    const ask = (event) => event.preventDefault()
    window.addEventListener('beforeunload', ask)
    return () => window.removeEventListener('beforeunload', ask)
  }, [hasChanges])

  return useBlocker(({ currentLocation, nextLocation }) => hasChanges && currentLocation.pathname !== nextLocation.pathname)
}
