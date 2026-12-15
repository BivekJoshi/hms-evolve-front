import client from './client.js'

/** `name` is income, deposits, beds or medicines; `params` the first and last day. */
export const getReport = (name, params) => client.get(`/hospital/reports/${name}`, { params })
