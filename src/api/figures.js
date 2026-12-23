import client from './client.js'

/** `params`: `calendar`, BS or AD, and `month`, like 2083-09. */
export const getFigures = (params) => client.get('/hospital/figures', { params })

/** The same for printing: an address of its own, so that the audit log knows they left on paper. */
export const getFiguresPaper = (params) => client.get('/hospital/figures/paper', { params })

export const getFiguresFile = (params) => client.get('/hospital/figures/file', { params })
