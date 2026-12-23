import client from './client.js'

// The general store: things that are not medicines. A change answers with the item or the request it was about.

const STORE = '/hospital/store'
const change = (path) => ({ id, ...values }) => client.post(path(id), values)

export const listStoreItems = (params) => client.get(`${STORE}/items`, { params })
export const getStoreItem = (id) => client.get(`${STORE}/items/${id}`).then((data) => data.item)
export const saveStoreItem = ({ id, ...values }) => (id ? client.put(`${STORE}/items/${id}`, values) : client.post(`${STORE}/items`, values))
export const addStoreStock = change((id) => `${STORE}/items/${id}/stock`)
export const throwAwayStock = change((id) => `${STORE}/batches/${id}/throw-away`)
export const returnToStore = change((id) => `${STORE}/movements/${id}/return`)
export const getStoreAlerts = () => client.get(`${STORE}/alerts`)
export const getShelf = (params) => client.get(`${STORE}/shelf`, { params }).then((data) => data.batches)
export const saveCount = (values) => client.post(`${STORE}/counts`, values)
export const takeStoreDelivery = (values) => client.post(`${STORE}/deliveries`, values)

export const getStoreChoices = () => client.get(`${STORE}/choices`)
export const listStoreRequests = (params) => client.get(`${STORE}/requests`, { params })
export const getStoreRequest = (id) => client.get(`${STORE}/requests/${id}`).then((data) => data.request)
export const askStore = (values) => client.post(`${STORE}/requests`, values)
/** `action` is "approve", "give", "refuse" or "cancel". */
export const changeStoreRequest = ({ id, action, ...values }) => client.post(`${STORE}/requests/${id}/${action}`, values)
export const receiveFromStore = change((id) => `${STORE}/handovers/${id}/receive`)
