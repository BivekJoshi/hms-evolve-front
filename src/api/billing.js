import client from './client.js'

export const getBillingOptions = (patientId) => client.get('/hospital/billing-options', { params: { patientId } })

export const listBills = (params) => client.get('/hospital/bills', { params })

export const getBill = (id) => client.get(`/hospital/bills/${id}`).then((data) => data.bill)

export const createBill = (values) => client.post('/hospital/bills', values)

export const refundBill = ({ id, ...values }) => client.post(`/hospital/bills/${id}/refund`, values)

export const nameLineDoctor = ({ id, lineId, ...values }) => client.put(`/hospital/bills/${id}/lines/${lineId}/doctor`, values)

// The admin's price list and tax rules

export const listServices = () => client.get('/hospital/services').then((data) => data.services)

export const createService = (values) => client.post('/hospital/services', values)

export const updateService = ({ id, ...values }) => client.patch(`/hospital/services/${id}`, values)

export const listTaxRules = () => client.get('/hospital/tax-rules').then((data) => data.taxRules)

export const createTaxRule = (values) => client.post('/hospital/tax-rules', values)

export const updateTaxRule = ({ id, ...values }) => client.patch(`/hospital/tax-rules/${id}`, values)
