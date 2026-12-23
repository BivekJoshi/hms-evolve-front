import client from './client.js'

export const listPatients = (params) => client.get('/hospital/patients', { params })

/** With which doctors a visit would be a follow-up now, until when, and what it costs then. */
export const listFollowUps = (patientId) => client.get(`/hospital/patients/${patientId}/follow-ups`)

export const createPatient = (values) => client.post('/hospital/patients', values)

export const updatePatient = ({ id, ...values }) => client.put(`/hospital/patients/${id}`, values)
