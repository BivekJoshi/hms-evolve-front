import client from './client.js'

export const listDoctors = () => client.get('/hospital/doctors').then((data) => data.doctors)

export const getDoctor = (id) => client.get(`/hospital/doctors/${id}`).then((data) => data.doctor)

export const updateDoctor = ({ id, ...values }) => client.put(`/hospital/doctors/${id}`, values)

export const addTimeOff = ({ doctorId, ...values }) => client.post(`/hospital/doctors/${doctorId}/time-off`, values)

export const removeTimeOff = ({ doctorId, id }) => client.delete(`/hospital/doctors/${doctorId}/time-off/${id}`)

export const listSlots = ({ doctorId, day }) =>
  client.get(`/hospital/doctors/${doctorId}/slots`, { params: { day } }).then((data) => data.slots)
