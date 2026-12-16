import client from './client.js'
import { toBody } from './formBody.js'
import { API_BASE_URL } from '../config/env.js'

// The hospital's own licences. Every change answers with all of them: `{ current, past }`.

const LICENCES = '/hospital/licences'

export const listLicences = () => client.get(LICENCES)
export const addLicence = (values) => client.post(LICENCES, toBody(values))
export const renewLicence = ({ id, ...values }) => client.post(`${LICENCES}/${id}/renew`, toBody(values))
export const endLicence = ({ id, ...values }) => client.post(`${LICENCES}/${id}/end`, values)

// Opened in a new tab; the session cookie goes with it.
export const licenceUrl = (id) => `${API_BASE_URL}${LICENCES}/${id}/file`
