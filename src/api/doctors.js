import client from './client.js'

export const listDoctors = () => client.get('/hospital/doctors').then((data) => data.doctors)

export const getDoctor = (id) => client.get(`/hospital/doctors/${id}`).then((data) => data.doctor)

export const updateDoctor = ({ id, ...values }) => client.put(`/hospital/doctors/${id}`, values)

export const addTimeOff = ({ doctorId, ...values }) => client.post(`/hospital/doctors/${doctorId}/time-off`, values)

export const removeTimeOff = ({ doctorId, id }) => client.delete(`/hospital/doctors/${doctorId}/time-off/${id}`)

/** `slots` are free, `taken` are not, and `noneFree` says why when nothing is. */
export const listSlots = ({ doctorId, day }) => client.get(`/hospital/doctors/${doctorId}/slots`, { params: { day } })
