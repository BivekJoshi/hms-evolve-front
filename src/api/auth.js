import client from './client.js'

export const signup = (payload) => client.post('/auth/signup', payload)

export const login = (payload) => client.post('/auth/login', payload)

export const logout = () => client.post('/auth/logout')

/** The signed-in user, their hospital and their permissions. Rejects with a 401 when nobody is signed in. */
export const checkAuth = () => client.get('/auth/check-auth')

export const updateProfile = (values) => client.patch('/auth/me', values)

export const changePassword = (values) => client.post('/auth/change-password', values)

export const forgotPassword = (email) => client.post('/auth/forgot-password', { email })

export const resetPassword = (values) => client.post('/auth/reset-password', values)
