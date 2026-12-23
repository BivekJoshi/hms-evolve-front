// Mirrors the backend's services/hospital/{store,storeRequest}.service.js.

const toOptions = (labels) => Object.entries(labels).map(([value, label]) => ({ value, label }))

export const STORE_LISTS = { ALL: 'Everything', LOW: 'Running low', EXPIRING: 'Expires soon', OFF: 'Not used any more' }

export const STORE_CATEGORIES = { MEDICAL: 'Medical supplies', LINEN: 'Linen', STATIONERY: 'Stationery', CLEANING: 'Cleaning material', OTHER: 'Other' }

/** What needs ordering or taking off the shelf, the worst first. */
export const STOCK_ALERTS = {
  OUT: { label: 'None left', color: 'error' },
  EXPIRED: { label: 'Expired', color: 'error' },
  LOW: { label: 'Running low', color: 'warning' },
  EXPIRING: { label: 'Expires soon', color: 'warning' },
}

export const stockAlertsOf = ({ usable, expired, isLow, isExpiring }) =>
  [isLow && (usable ? 'LOW' : 'OUT'), expired > 0 ? 'EXPIRED' : isExpiring && 'EXPIRING'].filter(Boolean)

export const STORE_CHANGES = { RECEIVED: 'Received', ISSUED: 'Given out', RETURNED: 'Came back', COUNTED: 'Counted', THROWN_AWAY: 'Thrown away' }

export const UNITS = ['piece', 'pair', 'box', 'packet', 'roll', 'bottle', 'set', 'litre', 'kg']

export const STORE_ITEM_FIELDS = [
  { name: 'name', label: 'What it is', required: true, full: true, hint: 'For example, Gloves, size M' },
  { name: 'category', label: 'Category', type: 'select', required: true, options: toOptions(STORE_CATEGORIES) },
  { name: 'unit', label: 'Counted in', required: true, suggestions: UNITS, hint: 'For example, box' },
  { name: 'lowAt', label: 'Lowest amount to keep', type: 'number', min: 0, hint: 'At this number it shows as running low' },
  { name: 'place', label: 'Where it lies', hint: 'For example, Shelf 3' },
  { name: 'note', label: 'Note', full: true },
]

export const ADD_STOCK_FIELDS = [
  { name: 'quantity', label: 'How many', type: 'number', required: true },
  { name: 'unitCost', label: 'What one cost (NPR)', type: 'number', min: 0, step: 'any', hint: 'Blank if it cost nothing' },
  { name: 'batchNo', label: 'Batch', hint: 'If it has one' },
  { name: 'expiresOn', label: 'Expires', type: 'date', englishFirst: true, hint: 'If it does' },
  { name: 'reason', label: 'Where it came from', full: true, hint: 'For example, Donated, or there before this app' },
]

const HOW_MANY = { name: 'quantity', label: 'How many', type: 'number', required: true, full: true }
export const THROW_AWAY_FIELDS = [HOW_MANY, { name: 'reason', label: 'Why', required: true, full: true, hint: 'For example, Expired or torn' }]
export const RETURN_FIELDS = [HOW_MANY, { name: 'reason', label: 'Note', full: true, hint: 'For example, Not needed after all' }]

export const REQUEST_LISTS = { OPEN: 'To give out', COMING: 'On the way', CLOSED: 'Closed' }

export const REQUEST_STATUS = {
  ASKED: { label: 'Asked for', color: 'warning' },
  APPROVED: { label: 'Approved', color: 'info' },
  GIVEN: { label: 'Given out', color: 'success' },
  REFUSED: { label: 'Refused', color: 'error' },
  CANCELLED: { label: 'Cancelled', color: 'default' },
}
export const URGENT = { URGENT: { label: 'Urgent', color: 'error' } }

export const REFUSE_FIELDS = [{ name: 'reason', label: 'Reason', required: true, full: true, hint: 'Whoever asked can read it' }]
export const RECEIVE_FIELDS = [{ name: 'note', label: 'Was something wrong?', full: true, hint: 'Leave blank if everything came' }]

const nameOf = (line) => `line-${line.id}`
/** A number for each line of a request. `most(line)` is the largest one, `start(line)` what is filled in. */
export const lineFields = (lines, most) => lines.map((line) => ({ name: nameOf(line), label: `${line.name} (${line.unit})`, type: 'number', min: 0, full: true, hint: `Up to ${most(line)}${line.inStore === undefined ? '' : `, ${line.inStore} in the store`}` }))
export const lineValues = (lines, start) => Object.fromEntries(lines.map((line) => [nameOf(line), String(start(line))]))
export const readLines = (lines, values) => lines.map((line) => ({ lineId: line.id, quantity: Number(values[nameOf(line)]) || 0 }))
