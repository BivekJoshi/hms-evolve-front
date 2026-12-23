import client from './client.js'
import { toBody } from './formBody.js'
import { API_BASE_URL } from '../config/env.js'

const path = (patientId, part) => `/hospital/records/${patientId}${part ? `/${part}` : ''}`

/** The patients this person may open. */
export const listRecords = (params) => client.get('/hospital/records', { params })

/** The departments, doctors and insurers the list can be narrowed by. */
export const getRecordFilters = () => client.get('/hospital/records/filters')

export const getRecord = (patientId) => client.get(path(patientId)).then((data) => data.record)

/** A section that is read when it is opened: "readings", "notes" and so on. */
export const getSection = ({ patientId, part, params }) => client.get(path(patientId, part), { params }).then((data) => data.section)

/**
 * Any change to the record: `part` is what is added to or changed, such as "warnings/5/end".
 * Answers with the whole record, or with the whole `section` it was made in.
 * `anyway` names the refusals this person was asked about and goes on with.
 */
export const changeRecord = ({ patientId, method = 'post', part, values, anyway }) =>
  client.request({ method, url: path(patientId, part), data: toBody(anyway ? { ...values, anyway } : values) })

// In the shape the allergies panel saves with (components/visit/AllergiesPanel.jsx): there `id` is the patient.
export const addRecordAllergy = ({ id, ...values }) => changeRecord({ patientId: id, part: 'allergies', values })
export const removeRecordAllergy = ({ id, allergyId }) => changeRecord({ patientId: id, method: 'delete', part: `allergies/${allergyId}` })

// In the shape LabPanel and ImagingPanel save with. `part` is "lab-orders" or "imaging-orders".
export const addOrder = (part) => ({ id, ...values }) => changeRecord({ patientId: id, part, values })
export const cancelOrder = (part) => ({ id, orderId, ...values }) => changeRecord({ patientId: id, part: `${part}/${orderId}/cancel`, values })

// Opened in a new tab or shown as a picture; the session cookie goes with it.
export const paperUrl = (patientId, id) => `${API_BASE_URL}${path(patientId, `papers/${id}`)}`
export const woundPhotoUrl = (patientId, woundId, checkId) => `${API_BASE_URL}${path(patientId, `wounds/${woundId}/checks/${checkId}/photo`)}`

/** `at` is when it was taken, so that a new photo is not mistaken for the old one. */
export const photoUrl = ({ id, photoAt }) => `${API_BASE_URL}${path(id, `photo?at=${encodeURIComponent(photoAt)}`)}`
export const savePhoto = ({ patientId, file }) => changeRecord({ patientId, method: 'put', part: 'photo', values: { file } })
export const removePhoto = ({ patientId }) => changeRecord({ patientId, method: 'delete', part: 'photo', values: {} })

// Referrals, as lists

export const listReferrals = (params) => client.get('/hospital/referrals', { params })

/** The other doctors here. */
export const listColleagues = () => client.get('/hospital/referrals/doctors').then((data) => data.doctors)
