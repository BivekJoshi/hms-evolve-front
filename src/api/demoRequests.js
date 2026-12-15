import client from './client.js'

/** Ask for a demo. Public. */
export const requestDemo = (email) => client.post('/demo-requests', { email })

// Platform admins

export const listDemoRequests = (params) => client.get('/platform/demo-requests', { params })

export const answerDemoRequest = ({ id, answered }) => client.patch(`/platform/demo-requests/${id}`, { answered })
