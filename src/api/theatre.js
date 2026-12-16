import client from './client.js'

const at = '/hospital/theatre'

export const listRooms = () => client.get(`${at}/rooms`).then((data) => data.rooms)
export const createRoom = (values) => client.post(`${at}/rooms`, values)
export const updateRoom = ({ id, ...values }) => client.patch(`${at}/rooms/${id}`, values)

export const getPlanningOptions = () => client.get(`${at}/options`)
export const listSurgeries = (params) => client.get(`${at}/surgeries`, { params }).then((data) => data.surgeries)
export const getSurgery = (id) => client.get(`${at}/surgeries/${id}`).then((data) => data.surgery)
export const planSurgery = (values) => client.post(`${at}/surgeries`, values)
export const changePlan = ({ id, ...values }) => client.put(`${at}/surgeries/${id}`, values)
export const cancelSurgery = ({ id, ...values }) => client.post(`${at}/surgeries/${id}/cancel`, values)
export const checkSurgery = ({ id, ...values }) => client.post(`${at}/surgeries/${id}/checks`, values)
export const returnToWard = ({ id, ...values }) => client.post(`${at}/surgeries/${id}/back-on-ward`, values)
export const writeSurgeryNote = ({ id, ...values }) => client.put(`${at}/surgeries/${id}/notes`, values)

// What is written down in the room
export const listTheatreStaff = () => client.get(`${at}/staff`).then((data) => data.people)
export const listImplants = (params) => client.get(`${at}/implants`, { params })

const add = (what) => ({ id, ...values }) => client.post(`${at}/surgeries/${id}/${what}`, values)
/** Crosses one line out: `{ id, lineId, reason }`. */
const crossOut = (what, how = 'remove') => ({ id, lineId, reason }) => client.post(`${at}/surgeries/${id}/${what}/${lineId}/${how}`, { reason })

export const addMember = add('team')
export const removeMember = ({ id, memberId }) => client.delete(`${at}/surgeries/${id}/team/${memberId}`)
export const addCount = add('counts')
export const addImplant = add('implants')
export const removeImplant = crossOut('implants')
export const addSample = add('samples')
export const removeSample = crossOut('samples')
export const sendSamples = add('samples/send')
export const addReading = add('readings')
export const cancelReading = crossOut('readings', 'cancel')
