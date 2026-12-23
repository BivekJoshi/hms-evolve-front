import client from './client.js'

const AMBULANCES = '/hospital/ambulances'
const TRIPS = `${AMBULANCES}/trips`

export const listAmbulances = () => client.get(AMBULANCES).then((data) => data.ambulances)
export const saveAmbulance = ({ id, ...values }) => (id ? client.put(`${AMBULANCES}/${id}`, values) : client.post(AMBULANCES, values))
export const setInService = ({ id, isInService }) => client.patch(`${AMBULANCES}/${id}`, { isInService })

export const listTrips = (params) => client.get(TRIPS, { params })
export const getTrip = (id) => client.get(`${TRIPS}/${id}`).then((data) => data.trip)
export const saveTrip = ({ id, ...values }) => (id ? client.put(`${TRIPS}/${id}`, values) : client.post(TRIPS, values))
export const sendAmbulance = ({ id, ambulanceId }) => client.post(`${TRIPS}/${id}/send`, { ambulanceId })
export const writeTime = ({ id, step, at }) => client.post(`${TRIPS}/${id}/times`, { step, at })
export const cancelTrip = ({ id, reason }) => client.post(`${TRIPS}/${id}/cancel`, { reason })
export const payTrip = ({ id, payment }) => client.post(`${TRIPS}/${id}/bill`, { payment })
