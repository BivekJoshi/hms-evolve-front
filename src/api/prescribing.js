import client from './client.js'

/** The warnings about medicines still being written. `at` is the visit or the stay they are for. */
export const checkMedicines = ({ visitId, stayId, kind }, medicines) =>
  client
    .post(visitId ? `/hospital/appointments/${visitId}/check-medicines` : `/hospital/admissions/${stayId}/check-medicines`, { medicines, kind })
    .then((data) => data.warnings)

export const listTemplates = () => client.get('/hospital/note-templates').then((data) => data.templates)
export const saveTemplate = (values) => client.post('/hospital/note-templates', values)
export const deleteTemplate = (id) => client.delete(`/hospital/note-templates/${id}`)

// What the pharmacist says about the hospital's medicines

const SAFETY = '/hospital/pharmacy/safety'

export const getSafety = () => client.get(SAFETY)
/** Put medicines on a list or take them off; `values` is `{ medicineIds, isHighAlert }` or `{ medicineIds, isTimeCritical }`. */
export const markHighAlert = (values) => client.put(`${SAFETY}/high-alert`, values)
export const markTimeCritical = (values) => client.put(`${SAFETY}/time-critical`, values)
export const addPair = (values) => client.post(`${SAFETY}/pairs`, values)
export const updatePair = ({ id, ...values }) => client.patch(`${SAFETY}/pairs/${id}`, values)
