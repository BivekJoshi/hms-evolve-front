// Mirrors the backend's services/hospital/equipment.service.js.

export const EQUIPMENT_LISTS = { IN_USE: 'In use', DUE: 'Service due', BROKEN: 'Broken', RETIRED: 'Out of use' }

export const EQUIPMENT_STATUS = {
  IN_USE: { label: 'In use', color: 'success' },
  BROKEN: { label: 'Broken', color: 'error' },
  RETIRED: { label: 'Out of use', color: 'default' },
}

export const DUE_STATE = {
  OK: { label: 'On time', color: 'success' },
  SOON: { label: 'Due soon', color: 'warning' },
  LATE: { label: 'Late', color: 'error' },
}

export const EQUIPMENT_EVENTS = { SERVICE: 'Serviced', CALIBRATION: 'Calibrated', FAULT: 'Reported as broken', REPAIR: 'Repaired', RETIRED: 'Taken out of use' }

export const EQUIPMENT_FIELDS = [
  { name: 'name', label: 'What it is', required: true, full: true, hint: 'For example, Anaesthetic machine' },
  { name: 'maker', label: 'Maker' },
  { name: 'model', label: 'Model' },
  { name: 'serialNo', label: 'Serial number' },
  { name: 'place', label: 'Where it stands', hint: 'For example, Theatre 1' },
  { name: 'boughtOn', label: 'Bought on', type: 'date' },
  { name: 'warrantyUntil', label: 'Warranty until', type: 'date' },
  { name: 'serviceEvery', label: 'Service every (months)', type: 'number', hint: 'Blank if it needs none' },
  { name: 'nextServiceOn', label: 'Next service', type: 'date', hint: 'Blank: worked out from the months', when: (values) => values.serviceEvery !== '' },
  { name: 'calibrateEvery', label: 'Calibrate every (months)', type: 'number', hint: 'For what measures, such as scales and lab machines' },
  { name: 'nextCalibrationOn', label: 'Next calibration', type: 'date', hint: 'Blank: worked out from the months', when: (values) => values.calibrateEvery !== '' },
  { name: 'note', label: 'Note', full: true, multiline: true, minRows: 2, hint: 'For example, who to call when it breaks' },
]

/** A date left over from months that were taken away again doesn't count. */
export const equipmentPayload = (values) => ({
  ...values,
  nextServiceOn: values.serviceEvery ? values.nextServiceOn : '',
  nextCalibrationOn: values.calibrateEvery ? values.nextCalibrationOn : '',
})

export const BROKEN_FIELDS = [{ name: 'note', label: 'What is wrong', required: true, full: true, multiline: true, minRows: 2, hint: 'For example, Screen stays dark' }]

const WORK_FIELDS = [
  { name: 'day', label: 'Done on', type: 'date', required: true },
  { name: 'doneBy', label: 'Done by', hint: 'The person or company' },
  { name: 'note', label: 'Note', full: true, multiline: true, minRows: 2, hint: 'For example, Filter changed' },
]
/** The forms for what happened: title, fields and button. */
export const EVENT_FORMS = {
  SERVICE: { title: 'Write down a service', fields: WORK_FIELDS, submitLabel: 'Save service' },
  CALIBRATION: { title: 'Write down a calibration', fields: WORK_FIELDS, submitLabel: 'Save calibration' },
  REPAIR: { title: 'It works again', fields: WORK_FIELDS, submitLabel: 'Save repair' },
  RETIRED: { title: 'Take it out of use?', text: 'It stays in the register with its history, and can’t be put back.', fields: [{ name: 'note', label: 'Why', required: true, full: true, hint: 'For example, No parts to be had any more' }], submitLabel: 'Take out of use' },
}
