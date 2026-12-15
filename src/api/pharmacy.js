import client from './client.js'

const PHARMACY = '/hospital/pharmacy'

export const listMedicines = (params) => client.get(`${PHARMACY}/medicines`, { params })

export const getMedicine = (id) => client.get(`${PHARMACY}/medicines/${id}`).then((data) => data.medicine)

export const createMedicine = (values) => client.post(`${PHARMACY}/medicines`, values)

export const updateMedicine = ({ id, ...values }) => client.patch(`${PHARMACY}/medicines/${id}`, values)

export const getStockAlerts = () => client.get(`${PHARMACY}/stock/alerts`)

export const receiveStock = (values) => client.post(`${PHARMACY}/stock/receive`, values)

export const correctStock = ({ batchId, ...values }) => client.post(`${PHARMACY}/stock/${batchId}/correct`, values)

export const writeOffStock = ({ batchId, ...values }) => client.post(`${PHARMACY}/stock/${batchId}/write-off`, values)

export const listPrescriptions = (params) => client.get(`${PHARMACY}/prescriptions`, { params })

export const getPrescription = (id) => client.get(`${PHARMACY}/prescriptions/${id}`).then((data) => data.prescription)

export const dispense = (values) => client.post(`${PHARMACY}/dispense`, values)

/** From a patient on the ward: off the stay's bill. Answers with the stay. */
export const returnFromStay = ({ dispenseId, ...values }) => client.post(`${PHARMACY}/dispenses/${dispenseId}/return`, values)

export const returnMedicines = ({ id, ...values }) => client.post(`${PHARMACY}/bills/${id}/return`, values)
