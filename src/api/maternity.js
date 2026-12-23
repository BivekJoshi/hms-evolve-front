import client from './client.js'

// The lists. One patient's pregnancies and certificates are sections of the record (records.js).

/** Pregnancies being followed, due soon, late for a check-up or ended. */
export const listPregnancies = (params) => client.get('/hospital/maternity', { params })

const CERTIFICATES = '/hospital/certificates'
export const listCertificates = (params) => client.get(CERTIFICATES, { params })

/** One with the hospital's letterhead, to print it: `{ certificate, hospital }`. */
export const getCertificate = (id) => client.get(`${CERTIFICATES}/${id}`)

export const cancelCertificate = ({ id, reason }) => client.post(`${CERTIFICATES}/${id}/cancel`, { reason })

/** Whether a paper is genuine, by the code on it. */
export const checkCertificate = (code) => client.get(`${CERTIFICATES}/check/${encodeURIComponent(code)}`).then((data) => data.certificate)
