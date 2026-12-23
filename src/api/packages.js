import client from './client.js'

/** `{ from, to }`: the days of which each package says how many were sold. */
export const listPackages = (params) => client.get('/hospital/packages', { params }).then((data) => data.packages)

/** Adds a package, or changes one (`id`): all of it, or only `isActive`. */
export const savePackage = ({ id, ...values }) => (id ? client.put(`/hospital/packages/${id}`, values) : client.post('/hospital/packages', values))

export const listPackageSales = (params) => client.get('/hospital/packages/sales', { params })

export const getPackageSale = (id) => client.get(`/hospital/packages/sales/${id}`).then((data) => data.sale)

export const sellPackage = (values) => client.post('/hospital/packages/sales', values)
