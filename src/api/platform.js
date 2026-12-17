import client from './client.js'
import { API_BASE_URL } from '../config/env.js'

export const listKybQueue = (status) => client.get('/platform/kyb', { params: { status } })

export const getKybReview = (hospitalId) =>
  client.get(`/platform/kyb/${hospitalId}`).then((data) => data.kyb)

export const approveKyb = (hospitalId) => client.post(`/platform/kyb/${hospitalId}/approve`)

export const rejectKyb = ({ hospitalId, reason }) =>
  client.post(`/platform/kyb/${hospitalId}/reject`, { reason })

export const correctHospital = ({ hospitalId, ...details }) => client.patch(`/platform/kyb/${hospitalId}`, details)

export const platformDocumentUrl = (documentId) =>
  `${API_BASE_URL}/platform/kyb/documents/${documentId}/file`
