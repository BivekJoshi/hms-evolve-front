// Backend API base URL. Set VITE_API_URL in .env (see .env.example).
export const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '')

// A hospital's own server: no landing page, and no links to register another hospital.
export const SINGLE_HOSPITAL = import.meta.env.VITE_SINGLE_HOSPITAL === 'true'
