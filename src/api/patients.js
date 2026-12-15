import client from './client.js'

export const listPatients = (params) => client.get('/hospital/patients', { params })

export const createPatient = (values) => client.post('/hospital/patients', values)

export const updatePatient = ({ id, ...values }) => client.put(`/hospital/patients/${id}`, values)
