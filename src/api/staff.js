import client from './client.js'

export const listStaff = (params) => client.get('/hospital/staff', { params })

export const createStaff = (values) => client.post('/hospital/staff', values)

export const updateStaff = ({ id, ...values }) => client.patch(`/hospital/staff/${id}`, values)
