import { useState } from 'react'
import { flushSync } from 'react-dom'

/**
 * Printing one thing of a page. `print(element)` puts it on paper; the page shows
 * `paper` somewhere outside of what it hides from print.
 */
export function usePaper() {
  const [paper, setPaper] = useState(null)
  const print = (element) => {
    flushSync(() => setPaper(element))
    window.print()
  }
  return { paper, print }
}
