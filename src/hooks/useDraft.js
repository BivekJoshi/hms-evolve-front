import { useState } from 'react'

/** A form over something that is saved. `toForm(saved)` gives its fields; `hasChanges` compares with that. */
export function useDraft(saved, toForm) {
  const [values, setValues] = useState(() => toForm(saved))
  return {
    values,
    hasChanges: JSON.stringify(values) !== JSON.stringify(toForm(saved)),
    change: (name, value) => setValues((current) => ({ ...current, [name]: value })),
    /** Take over what is saved, also after saving: the server may have tidied it. */
    reset: (next = saved) => setValues(toForm(next)),
  }
}
