import client from './client.js'

const path = (id) => `/hospital/appointments/${id}`

export const getVisit = (id) => client.get(`${path(id)}/visit`).then((data) => data.visit)

export const recordVitals = ({ id, ...readings }) => client.post(`${path(id)}/vitals`, readings)

export const addAllergy = ({ id, ...allergy }) => client.post(`${path(id)}/allergies`, allergy)

export const removeAllergy = ({ id, allergyId }) => client.delete(`${path(id)}/allergies/${allergyId}`)

export const askForBed = ({ id, note }) => client.post(`${path(id)}/admission`, { note })

export const saveConsultation = ({ id, ...values }) => client.put(`${path(id)}/consultation`, values)

export const addVisitNote = ({ id, text }) => client.post(`${path(id)}/consultation/notes`, { text })
