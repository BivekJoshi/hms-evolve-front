import client from './client.js'

const LAB = '/hospital/lab'

export const listCritical = (params) => client.get(`${LAB}/critical`, { params })

export const answerCritical = ({ id, ...values }) => client.post(`${LAB}/critical/${id}/answer`, values)

export const listControls = () => client.get(`${LAB}/controls`).then((data) => data.controls)

export const getControl = (id) => client.get(`${LAB}/controls/${id}`).then((data) => data.control)

export const createControl = (values) => client.post(`${LAB}/controls`, values)

export const switchControl = ({ id, isActive }) => client.patch(`${LAB}/controls/${id}`, { isActive })

export const runControl = ({ id, ...values }) => client.post(`${LAB}/controls/${id}/runs`, values)

export const listOutsideLabs = () => client.get(`${LAB}/outside-labs`).then((data) => data.labs)

export const createOutsideLab = (values) => client.post(`${LAB}/outside-labs`, values)

export const updateOutsideLab = ({ id, ...values }) => client.patch(`${LAB}/outside-labs/${id}`, values)

export const listSendOuts = (params) => client.get(`${LAB}/send-outs`, { params })

// These two answer with the whole order

export const sendAway = ({ id, ...values }) => client.post(`${LAB}/orders/${id}/send-outs`, values)

export const cancelSendOut = ({ sendOutId, reason }) => client.post(`${LAB}/send-outs/${sendOutId}/cancel`, { reason })
