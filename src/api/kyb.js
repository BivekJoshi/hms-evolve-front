import client from './client.js'
import { API_BASE_URL } from '../config/env.js'

export const getKyb = () => client.get('/hospital/kyb').then((data) => data.kyb)

export const saveKyb = (values) => client.put('/hospital/kyb', values).then((data) => data.kyb)

export const submitKyb = () => client.post('/hospital/kyb/submit')

export function uploadKybDocument({ type, file }) {
  const form = new FormData()
  form.append('type', type)
  form.append('file', file)
  return client.post('/hospital/kyb/documents', form).then((data) => data.document)
}

export const deleteKybDocument = (documentId) => client.delete(`/hospital/kyb/documents/${documentId}`)

/** Opened in a new tab; the session cookie authorises it. */
export const kybDocumentUrl = (documentId) => `${API_BASE_URL}/hospital/kyb/documents/${documentId}/file`

export const addBankAccount = (values) =>
  client.post('/hospital/kyb/bank-accounts', values).then((data) => data.kyb)

export const updateBankAccount = ({ id, ...values }) =>
  client.put(`/hospital/kyb/bank-accounts/${id}`, values).then((data) => data.kyb)

export const deleteBankAccount = (id) =>
  client.delete(`/hospital/kyb/bank-accounts/${id}`).then((data) => data.kyb)

export const choosePlan = ({ planId, billingCycle }) =>
  client.put('/hospital/kyb/plan', { planId, billingCycle }).then((data) => data.kyb)

export const getHospitalOverview = () => client.get('/hospital/overview')
