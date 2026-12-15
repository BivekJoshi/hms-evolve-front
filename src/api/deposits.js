import client from './client.js'

export const listDeposits = (params) => client.get('/hospital/deposits', { params })

export const getDeposit = (patientId) => client.get(`/hospital/deposits/${patientId}`).then((data) => data.deposit)

export const takeDeposit = ({ patientId, ...values }) => client.post(`/hospital/deposits/${patientId}`, values)

export const giveBackDeposit = ({ patientId, ...values }) => client.post(`/hospital/deposits/${patientId}/give-back`, values)
