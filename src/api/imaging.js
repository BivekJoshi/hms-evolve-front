import client from './client.js'

const IMAGING = '/hospital/imaging'

export const listStudies = (params) => client.get(`${IMAGING}/studies`, { params })
export const createStudy = (values) => client.post(`${IMAGING}/studies`, values)
export const updateStudy = ({ id, ...values }) => client.patch(`${IMAGING}/studies/${id}`, values)

export const listImagingOrders = (params) => client.get(`${IMAGING}/orders`, { params })
export const getImagingOrder = (id) => client.get(`${IMAGING}/orders/${id}`).then((data) => data.order)
export const createImagingOrder = (values) => client.post(`${IMAGING}/orders`, values)
export const payImagingOrder = ({ id, payment }) => client.post(`${IMAGING}/orders/${id}/pay`, { payment })
export const putImagingOnStay = ({ id }) => client.post(`${IMAGING}/orders/${id}/put-on-stay`)
export const cancelImagingOrder = ({ id, reason }) => client.post(`${IMAGING}/orders/${id}/cancel`, { reason })

export const takePictures = ({ id, studyId, note }) => client.post(`${IMAGING}/orders/${id}/studies/${studyId}/pictures`, { note })
/** Doctors a report can be put down to. */
export const listReaders = () => client.get(`${IMAGING}/readers`).then((data) => data.doctors)
export const writeReport = ({ id, studyId, ...report }) => client.put(`${IMAGING}/orders/${id}/studies/${studyId}/report`, report)

// The doctor's: these answer with the visit, or with the stay

export const orderImagingFromVisit = ({ id, ...values }) => client.post(`/hospital/appointments/${id}/imaging-orders`, values)
export const cancelImagingFromVisit = ({ id, orderId, reason }) => client.post(`/hospital/appointments/${id}/imaging-orders/${orderId}/cancel`, { reason })
export const orderImagingFromStay = ({ id, ...values }) => client.post(`/hospital/admissions/${id}/imaging-orders`, values)
export const cancelImagingFromStay = ({ id, orderId, reason }) => client.post(`/hospital/admissions/${id}/imaging-orders/${orderId}/cancel`, { reason })
