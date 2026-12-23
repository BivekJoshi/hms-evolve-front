import client from './client.js'

// What has to be cleaned. A change answers with everything still to do.

const CLEANING = '/hospital/cleaning'

export const listCleaning = () => client.get(CLEANING).then((data) => data.wards)
export const listCleaned = (params) => client.get(CLEANING, { params: { ...params, list: 'CLOSED' } })
export const getCleaningPlaces = () => client.get(`${CLEANING}/places`).then((data) => data.wards)
export const askCleaning = (values) => client.post(CLEANING, values)
/** `action` is "start", "done" or "cancel". */
export const changeCleaning = ({ id, action, ...values }) => client.post(`${CLEANING}/${id}/${action}`, values)
