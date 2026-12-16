import client from './client.js'

export const signup = (payload) => client.post('/auth/signup', payload)

export const login = (payload) => client.post('/auth/login', payload)

/** The second step: `{ ticket, code }`, with the ticket `login` answered. */
export const loginWithCode = (payload) => client.post('/auth/login/code', payload)

/** A ticket to go on with this sign-in at another address. It lasts a minute and works once. */
export const leaveForAddress = () => client.post('/auth/move')

/** Asked at that address, with the ticket. Answers like `login`. */
export const arriveAtAddress = (ticket) => client.post('/auth/arrive', { ticket })

export const logout = () => client.post('/auth/logout')

/** The signed-in user, their hospital and their permissions. Rejects with a 401 when nobody is signed in. */
export const checkAuth = () => client.get('/auth/check-auth')

export const updateProfile = (values) => client.patch('/auth/me', values)

export const changePassword = (values) => client.post('/auth/change-password', values)

export const forgotPassword = (email) => client.post('/auth/forgot-password', { email })

export const resetPassword = (values) => client.post('/auth/reset-password', values)

// Where you are signed in, and the second step

export const getSecurity = () => client.get('/auth/security')

export const signOutDevice = (id) => client.delete(`/auth/sessions/${id}`)

export const signOutOthers = () => client.delete('/auth/sessions')

export const startTwoStep = (values) => client.post('/auth/two-step', values)

export const confirmTwoStep = (values) => client.post('/auth/two-step/confirm', values)

export const renewCodes = (values) => client.post('/auth/two-step/codes', values)

export const turnOffTwoStep = (values) => client.post('/auth/two-step/off', values)
