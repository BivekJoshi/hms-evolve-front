import client from './client.js'

const at = '/hospital/purchasing'

export const listSuppliers = (params) => client.get(`${at}/suppliers`, { params })
export const getSupplier = (id) => client.get(`${at}/suppliers/${id}`).then((data) => data.supplier)
export const createSupplier = (values) => client.post(`${at}/suppliers`, values)
export const updateSupplier = ({ id, ...values }) => client.patch(`${at}/suppliers/${id}`, values)
export const paySupplier = ({ id, ...values }) => client.post(`${at}/suppliers/${id}/payments`, values)
export const cancelSupplierPayment = ({ id, paymentId, ...values }) => client.post(`${at}/suppliers/${id}/payments/${paymentId}/cancel`, values)

export const listPurchases = (params) => client.get(`${at}/orders`, { params })
export const getPurchase = (id) => client.get(`${at}/orders/${id}`).then((data) => data.order)
export const createPurchase = (values) => client.post(`${at}/orders`, values)
export const closePurchase = ({ id, ...values }) => client.post(`${at}/orders/${id}/close`, values)

export const listDeliveries = (params) => client.get(`${at}/deliveries`, { params })
export const getDelivery = (id) => client.get(`${at}/deliveries/${id}`).then((data) => data.delivery)
export const takeDelivery = (values) => client.post(`${at}/deliveries`, values)
