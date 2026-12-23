// Mirrors the backend's services/hospital/ambulance*.service.js.

export const AMBULANCE_STATE = {
  FREE: { label: 'Free', color: 'success' },
  OUT: { label: 'On a trip', color: 'warning' },
  OFF: { label: 'Not in service', color: 'default' },
}

export const TRIP_LISTS = { OPEN: 'Going on', DONE: 'Done', CANCELLED: 'Cancelled' }

export const TRIP_STATE = {
  ASKED: { label: 'Needs an ambulance', color: 'error' },
  READY: { label: 'Ready to go', color: 'warning' },
  OUT: { label: 'On the way', color: 'info' },
  REACHED: { label: 'Got there', color: 'info' },
  DONE: { label: 'Back', color: 'success' },
  CANCELLED: { label: 'Cancelled', color: 'default' },
}

/** What can be written down next, by where the trip stands. */
export const NEXT_STEP = { READY: { step: 'LEFT', label: 'It has left' }, OUT: { step: 'REACHED', label: 'It got there' }, REACHED: { step: 'BACK', label: 'It is back' } }

export const AMBULANCE_FIELDS = [
  { name: 'plateNo', label: 'Number plate', required: true },
  { name: 'driverName', label: 'Driver' },
  { name: 'driverPhone', label: 'Phone in the ambulance', type: 'tel' },
  { name: 'note', label: 'Note', hint: 'For example, has oxygen' },
]

const freeOnes = (ambulances) => ambulances.filter(({ state }) => state === 'FREE').map(({ id, plateNo, driverName }) => ({ value: String(id), label: [plateNo, driverName].filter(Boolean).join(', ') }))

export const TRIP_FIELDS = [
  { name: 'callerName', label: 'Who asked', required: true },
  { name: 'callerPhone', label: 'Phone', type: 'tel' },
  { name: 'pickUp', label: 'Where to pick up', required: true, full: true },
  { name: 'comesHere', label: 'Brings the patient to our emergency department', type: 'checkbox', full: true, hint: 'The emergency board then shows that somebody is on the way' },
  { name: 'destination', label: 'Where to go', required: true, full: true },
  { name: 'note', label: 'Note for the driver and the emergency', full: true, maxLength: 255 },
]

export const sendField = (ambulances, more) => ({ name: 'ambulanceId', label: 'Ambulance', type: 'select', options: freeOnes(ambulances), full: true, ...more })
export const newTripFields = (ambulances) => {
  const ambulance = sendField(ambulances, { hint: 'Can be chosen later' })
  return [...TRIP_FIELDS, { ...ambulance, options: [{ value: '', label: 'Not yet' }, ...ambulance.options] }, { name: 'askedAt', label: 'When they called', type: 'datetime-local', hint: 'Leave empty for now', full: true }]
}

export const CANCEL_TRIP_FIELDS = [{ name: 'reason', label: 'Reason', required: true, full: true }]
export const TIME_FIELDS = [{ name: 'at', label: 'When', type: 'datetime-local', required: true, full: true }]
