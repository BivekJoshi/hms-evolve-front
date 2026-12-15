import client from './client.js'

const LAB = '/hospital/lab'

export const listLabTests = (params) => client.get(`${LAB}/tests`, { params })

export const saveLabTest = ({ id, ...values }) => (id ? client.put(`${LAB}/tests/${id}`, values) : client.post(`${LAB}/tests`, values))

export const switchLabTest = ({ id, isActive }) => client.patch(`${LAB}/tests/${id}`, { isActive })

export const listLabOrders = (params) => client.get(`${LAB}/orders`, { params })

export const getLabOrder = (id) => client.get(`${LAB}/orders/${id}`).then((data) => data.order)

export const createLabOrder = (values) => client.post(`${LAB}/orders`, values)

export const payLabOrder = ({ id, payment }) => client.post(`${LAB}/orders/${id}/pay`, { payment })

export const cancelLabOrder = ({ id, reason }) => client.post(`${LAB}/orders/${id}/cancel`, { reason })

export const takeSamples = ({ id, types }) => client.post(`${LAB}/orders/${id}/samples`, { types })

export const rejectSample = ({ sampleId, reason }) => client.post(`${LAB}/samples/${sampleId}/reject`, { reason })

export const saveResults = ({ id, tests }) => client.put(`${LAB}/orders/${id}/results`, { tests })

// The doctor's, from a visit: these answer with the visit

export const orderFromVisit = ({ appointmentId, ...values }) => client.post(`/hospital/appointments/${appointmentId}/lab-orders`, values)

export const cancelFromVisit = ({ appointmentId, orderId, reason }) =>
  client.post(`/hospital/appointments/${appointmentId}/lab-orders/${orderId}/cancel`, { reason })
