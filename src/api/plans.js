import client from './client.js'

/** The plans on offer. Public. */
export const listPlans = () => client.get('/plans').then((data) => data.plans)

// Platform admins

export const listAdminPlans = () => client.get('/platform/plans').then((data) => data.plans)

export const createPlan = (values) => client.post('/platform/plans', values)

export const updatePlan = ({ id, ...values }) => client.patch(`/platform/plans/${id}`, values)

export const deletePlan = (id) => client.delete(`/platform/plans/${id}`)
