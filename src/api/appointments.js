import client from './client.js'

export const listAppointments = (params) => client.get('/hospital/appointments', { params })

export const getAppointment = (id) => client.get(`/hospital/appointments/${id}`).then((data) => data.appointment)

export const findByTicket = (code) => client.get(`/hospital/tickets/${encodeURIComponent(code)}`)

export const bookAppointment = (values) => client.post('/hospital/appointments', values)

export const addWalkIn = (values) => client.post('/hospital/appointments/walk-in', values)

/** `action` is check-in, call, complete, no-show, cancel or reschedule. */
export const actOnAppointment = ({ id, action, ...values }) => client.post(`/hospital/appointments/${id}/${action}`, values)
