import { useEffect, useState } from 'react'

/** The value once it has stopped changing for a moment: search as someone types, not on every letter. */
export function useDebouncedValue(value, delay = 300) {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return settled
}
