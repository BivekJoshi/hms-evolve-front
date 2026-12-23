import client from './client.js'

// The blood bank. What is done for one patient on their own page goes through api/records.js.

const BLOOD = '/hospital/blood'

export const getBloodStock = () => client.get(`${BLOOD}/stock`).then((data) => data.stock)

export const getBloodSetup = () => client.get(`${BLOOD}/setup`).then((data) => data.setup)
/** A part of the setup: '' for the rules, "components", "tests" or "tests/5". Answers with all of it. */
export const changeBloodSetup = ({ part = '', method = 'post', ...values }) => client.request({ method, url: `${BLOOD}/setup${part && `/${part}`}`, data: values })

/** `list` is "requests", "units", "donors" or "samples". */
export const listBlood = (list, params) => client.get(`${BLOOD}/${list}`, { params })

export const getBloodRequest = (id) => client.get(`${BLOOD}/requests/${id}`).then((data) => data.request)
export const getBloodUnit = (id) => client.get(`${BLOOD}/units/${id}`).then((data) => data.unit)
export const getBloodDonor = (id) => client.get(`${BLOOD}/donors/${id}`).then((data) => data.donor)

/** Any change in the laboratory: `path` is what it is done to, such as "units/5/group". */
export const changeBlood = ({ path, method = 'post', ...values }) => client.request({ method, url: `${BLOOD}/${path}`, data: values })

/** What of the stock would do for a request, for the doctor who takes it at once. */
export const getFittingUnits = ({ patientId, requestId }) => client.get(`/hospital/records/${patientId}/blood/requests/${requestId}/units`)
