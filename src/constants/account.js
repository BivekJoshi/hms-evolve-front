export const TWO_STEP = {
  true: { label: 'On', color: 'success' },
  false: { label: 'Off', color: 'default' },
}

export const THIS_DEVICE = { true: { label: 'This device', color: 'success' } }

/** Fewer than this many recovery codes left: time for new ones. */
export const FEW_CODES = 3

/** For anything that makes the account weaker: whoever only sits at the open computer can't do it. */
export const PROVE_FIELDS = [
  { name: 'password', label: 'Your password', type: 'password', required: true },
  { name: 'code', label: 'Code from the app', required: true, hint: 'Or one of your recovery codes' },
]
