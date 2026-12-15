import axios from 'axios'
import { API_BASE_URL } from '../config/env.js'

// withCredentials sends the httpOnly session cookie the backend sets on login.
const client = axios.create({ baseURL: API_BASE_URL, withCredentials: true })

// Resolve with the response body. Reject with an Error whose message can go
// straight on screen, plus `status` and the backend's `code` for decisions.
client.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const data = error.response?.data
    const message =
      data?.message ||
      (error.response
        ? 'Something went wrong. Try again.'
        : 'Could not reach the server. Check your connection and try again.')

    const apiError = new Error(message)
    apiError.status = error.response?.status ?? 0
    apiError.code = data?.code
    apiError.data = data
    return Promise.reject(apiError)
  },
)

export default client
