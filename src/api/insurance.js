import client from './client.js'
import { API_BASE_URL } from '../config/env.js'

// The hospital's insurers

export const listInsurers = () => client.get('/hospital/insurers').then((data) => data.insurers)

export const createInsurer = (values) => client.post('/hospital/insurers', values)

export const updateInsurer = ({ id, ...values }) => client.put(`/hospital/insurers/${id}`, values)

export const switchInsurer = ({ id, isActive }) => client.patch(`/hospital/insurers/${id}`, { isActive })

// A patient's insurance. Every answer has the patient, all their insurance, and the insurers to choose from.

const path = (patientId, id) => `/hospital/patients/${patientId}/insurance${id ? `/${id}` : ''}`

export const getInsurance = (patientId) => client.get(path(patientId))

export const addInsurance = ({ patientId, ...values }) => client.post(path(patientId), values)

export const updateInsurance = ({ patientId, id, ...values }) => client.put(path(patientId, id), values)

export const removeInsurance = ({ patientId, id }) => client.delete(path(patientId, id))

export function uploadCard({ patientId, id, file }) {
  const form = new FormData()
  form.append('file', file)
  return client.post(`${path(patientId, id)}/card`, form)
}

/** Opened in a new tab; the session cookie goes with it. */
export const cardUrl = (patientId, id) => `${API_BASE_URL}${path(patientId, id)}/card`
