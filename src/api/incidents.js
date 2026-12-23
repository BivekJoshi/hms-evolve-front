import client from './client.js'

// What went wrong here, and what patients and families say about us.

const INCIDENTS = '/hospital/incidents'
const COMPLAINTS = '/hospital/complaints'

/** Who will read a report, and who can be named in one. */
export const getIncidentOptions = () => client.get(`${INCIDENTS}/options`)
export const listMyIncidents = (params) => client.get(`${INCIDENTS}/mine`, { params })
export const listIncidents = (params) => client.get(INCIDENTS, { params })
export const getIncidentFigures = () => client.get(`${INCIDENTS}/figures`)
export const getIncident = (id) => client.get(`${INCIDENTS}/${id}`).then((data) => data.incident)
/** Without a name it goes to an address of its own, which keeps nothing of who sent it. */
export const reportIncident = ({ isUnnamed, ...values }) => client.post(isUnnamed ? `${INCIDENTS}/unnamed` : INCIDENTS, values)
/** `step` is "assign", "findings", "tasks", "close" or "reopen". */
export const followIncident = ({ id, step, ...values }) => client.post(`${INCIDENTS}/${id}/${step}`, values)

export const listComplaints = (params) => client.get(COMPLAINTS, { params })
export const getComplaintOptions = () => client.get(`${COMPLAINTS}/options`)
export const getComplaint = (id) => client.get(`${COMPLAINTS}/${id}`).then((data) => data.complaint)
export const takeComplaint = (values) => client.post(COMPLAINTS, values)
export const writeOnComplaint = ({ id, ...values }) => client.post(`${COMPLAINTS}/${id}/entries`, values)
