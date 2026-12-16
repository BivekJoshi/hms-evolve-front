import { useState } from 'react'

/**
 * The short forms of a page that has several. `mutations` are named, and
 * `open(name, props)` shows a FormDialog that saves with that one; `notice` is what
 * the server said when it was saved. Give the result to components/common/FormDialogs.jsx.
 */
export function useFormDialog(mutations) {
  const [current, setCurrent] = useState(null)
  const [notice, setNotice] = useState('')

  const open = (name, props) => {
    mutations[name].reset()
    setCurrent({ name, props })
  }
  const close = () => setCurrent(null)
  const dialog = current && {
    ...current.props,
    mutation: mutations[current.name],
    onClose: close,
    onSaved: (response) => {
      close()
      setNotice(response?.message ?? 'Saved')
      current.props.onSaved?.(response)
    },
  }
  return { open, dialog, notice, setNotice }
}
