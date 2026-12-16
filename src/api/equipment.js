import client from './client.js'

// Machines and instruments. A change answers with the one it was about.

const EQUIPMENT = '/hospital/equipment'
const one = (data) => data.equipment

export const listEquipment = (params) => client.get(EQUIPMENT, { params })
export const getEquipment = (id) => client.get(`${EQUIPMENT}/${id}`).then(one)
export const saveEquipment = ({ id, ...values }) => (id ? client.put(`${EQUIPMENT}/${id}`, values) : client.post(EQUIPMENT, values))
export const reportBroken = ({ id, ...values }) => client.post(`${EQUIPMENT}/${id}/broken`, values)
export const addEquipmentEvent = ({ id, ...values }) => client.post(`${EQUIPMENT}/${id}/events`, values)
