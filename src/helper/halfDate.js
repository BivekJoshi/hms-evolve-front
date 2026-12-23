/**
 * A date that is only half typed is no value to its page: saved like that, it would be left
 * out and nobody would notice. So its field (form/DateField.jsx) stops the saving and says why.
 */
const ASK = 'hms:save'

/** `stop(event)` runs before the form around the field is sent, or before a page without a form saves. Gives back how to end it. */
export function onSaving(form, stop) {
  const [target, name] = form ? [form, 'submit'] : [window, ASK]
  target.addEventListener(name, stop, true)
  return () => target.removeEventListener(name, stop, true)
}

/** For a page that saves without a form, before it does: true if it must wait for the rest of a date. */
export const hasHalfDate = () => !window.dispatchEvent(new Event(ASK, { cancelable: true }))
