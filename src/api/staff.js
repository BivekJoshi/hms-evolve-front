import client from './client.js'

export const listStaff = (params) => client.get('/hospital/staff', { params })

export const createStaff = (values) => client.post('/hospital/staff', values)

export const updateStaff = ({ id, ...values }) => client.patch(`/hospital/staff/${id}`, values)

export const getStaffAccess = (id) => client.get(`/hospital/staff/${id}/access`).then((data) => data.access)

export const signStaffOut = ({ id }) => client.delete(`/hospital/staff/${id}/sessions`)

export const dropStaffTwoStep = ({ id }) => client.delete(`/hospital/staff/${id}/two-step`)
