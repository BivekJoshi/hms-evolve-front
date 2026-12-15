import client from './client.js'

const ADMISSIONS = '/hospital/admissions'

/** Every change to a stay is a POST that answers with the whole stay. */
const change = (action) => ({ id, ...values }) => client.post(`${ADMISSIONS}/${id}/${action}`, values)

export const listAdmissions = (params) => client.get(ADMISSIONS, { params })

export const getAdmission = (id) => client.get(`${ADMISSIONS}/${id}`).then((data) => data.admission)

// The front desk

/** With `id`, someone a doctor asked a bed for; without, anyone. */
export const admitPatient = ({ id, ...values }) => client.post(id ? `${ADMISSIONS}/${id}/admit` : ADMISSIONS, values)
export const movePatient = change('move')
export const cancelAdmission = change('cancel')
export const addCharge = change('charges')
export const cancelCharge = ({ id, chargeId, reason }) => client.post(`${ADMISSIONS}/${id}/charges/${chargeId}/cancel`, { reason })
export const discharge = change('discharge')

// The ward
export const recordStayVitals = change('vitals')
export const addStayAllergy = change('allergies')
export const removeStayAllergy = ({ id, allergyId }) => client.delete(`${ADMISSIONS}/${id}/allergies/${allergyId}`)
export const writeRound = change('rounds')
export const writeSummary = change('summary')
export const keepInHospital = change('keep')
export const orderStayTests = change('lab-orders')
export const cancelStayTests = ({ id, orderId, reason }) => client.post(`${ADMISSIONS}/${id}/lab-orders/${orderId}/cancel`, { reason })
