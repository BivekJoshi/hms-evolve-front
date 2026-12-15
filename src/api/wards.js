import client from './client.js'

// Every change answers with all wards.

export const listWards = () => client.get('/hospital/wards').then((data) => data.wards)

export const createWard = (values) => client.post('/hospital/wards', values)

export const updateWard = ({ id, ...values }) => client.patch(`/hospital/wards/${id}`, values)

export const addBeds = ({ id, count }) => client.post(`/hospital/wards/${id}/beds`, { count })

export const updateBed = ({ id, ...values }) => client.patch(`/hospital/beds/${id}`, values)
