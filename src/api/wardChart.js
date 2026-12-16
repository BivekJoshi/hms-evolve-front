import client from './client.js'

const chart = (id) => `/hospital/admissions/${id}/chart`

/** Every change answers with the whole chart. */
const add = (part) => ({ id, ...values }) => client.post(`${chart(id)}/${part}`, values)
const close = (part, action) => ({ id, entryId, ...values }) => client.post(`${chart(id)}/${part}/${entryId}/${action}`, values)

export const getWardBoard = () => client.get('/hospital/ward-board').then((data) => data.wards)
export const getNurses = () => client.get('/hospital/ward-board/nurses').then((data) => data.nurses)
export const getHandovers = (wardId) => client.get(`/hospital/wards/${wardId}/handovers`)
export const giveWard = (values) => client.post('/hospital/ward-board/handovers', values)
export const takeWard = ({ id }) => client.post(`/hospital/ward-board/handovers/${id}/take`)
export const getWardChart = (id) => client.get(chart(id)).then((data) => data.chart)

export const recordMedicine = add('medicines')
export const cancelMedicine = close('medicines', 'cancel')
export const stopMedicine = add('stops')
export const recordFluid = add('fluids')
export const cancelFluid = close('fluids', 'cancel')
export const writeNursingNote = add('notes')
export const startPlan = add('plans')
export const endPlan = close('plans', 'end')
export const setReadings = ({ id, ...values }) => client.put(`${chart(id)}/readings`, values)
