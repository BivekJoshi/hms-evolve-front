import client from './client.js'

export const signup = (payload) => client.post('/auth/signup', payload)

export const login = (payload) => client.post('/auth/login', payload)

export const logout = () => client.post('/auth/logout')

/** The current session, or null when nobody is signed in. */
export async function checkAuth() {
  try {
    return await client.get('/auth/check-auth')
  } catch (error) {
    if (error.status === 401) return null
    throw error
  }
}
