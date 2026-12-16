import client from './client.js'

/** `name` is one of constants/reports.js; `params` the first and last day. */
export const getReport = (name, params) => client.get(`/hospital/reports/${name}`, { params })

export const getLimits = () => client.get('/hospital/limits').then((data) => data.limits)

/** All of them together: an empty one is turned off. */
export const saveLimits = (limits) => client.put('/hospital/limits', limits)

/** The limits that are passed right now. */
export const listWarnings = () => client.get('/hospital/warnings').then((data) => data.warnings)
