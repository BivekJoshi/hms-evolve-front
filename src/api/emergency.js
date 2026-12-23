import client from './client.js'

// The emergency department. A change answers with the whole visit it was about.

const EMERGENCY = '/hospital/emergency'
const at = (id, part) => `${EMERGENCY}/${id}${part ? `/${part}` : ''}`

export const getBoard = () => client.get(EMERGENCY)
export const listEnded = (params) => client.get(`${EMERGENCY}/ended`, { params })
export const listOwing = (params) => client.get(`${EMERGENCY}/owing`, { params })
/** As `{ rows }`, for components/common/SearchPicker.jsx. */
export const findArriving = ({ search }) => client.get(`${EMERGENCY}/patients`, { params: { search } }).then(({ patients }) => ({ rows: patients }))
export const getEmergencySetup = () => client.get(`${EMERGENCY}/setup`).then((data) => data.setup)
export const saveEmergencySetup = (values) => client.put(`${EMERGENCY}/setup`, values)
export const getEmergency = (id) => client.get(at(id)).then((data) => data.visit)
export const arrive = (values) => client.post(EMERGENCY, values)
export const changeEmergency = ({ id, ...values }) => client.patch(at(id), values)
export const identify = ({ id, ...values }) => client.post(at(id, 'identify'), values)
export const triage = ({ id, ...values }) => client.post(at(id, 'triage'), values)
export const takePatient = ({ id, fromDoctorId }) => client.post(at(id, 'take'), { fromDoctorId })
export const endEmergency = ({ id, ...values }) => client.post(at(id, 'end'), values)
export const takeBackEnd = ({ id, reason }) => client.post(at(id, 'take-back'), { reason })
export const payEmergency = ({ id, payment }) => client.post(at(id, 'bill'), { payment })
export const putTestsOnStay = ({ id }) => client.post(at(id, 'put-on-stay'))
