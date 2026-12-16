import client from './client.js'

// What the app tells me

export const listNotices = (params) => client.get('/hospital/notifications', { params })
export const countUnread = () => client.get('/hospital/notifications/unread')
/** `{ id }` for one, `{}` for all of them. */
export const readNotices = (values) => client.post('/hospital/notifications/read', values)

// Tasks

export const listTasks = (params) => client.get('/hospital/tasks', { params })
export const listPatientTasks = (patientId) => client.get(`/hospital/records/${patientId}/tasks`).then((data) => data.tasks)
/** Everyone a task can be given to. */
export const listTaskPeople = () => client.get('/hospital/tasks/people').then((data) => data.people)
/** `part` is "5/take", "5/close", "hand-over", or nothing for a new task. */
export const changeTask = ({ part, ...values }) => client.post(`/hospital/tasks${part ? `/${part}` : ''}`, values)

// Patients to phone

export const listReminders = (params) => client.get('/hospital/reminders', { params })
export const listCalls = (params) => client.get('/hospital/reminders/calls', { params })
export const addCall = (values) => client.post('/hospital/reminders', values)

// Who did what

export const listAudit = (params) => client.get('/hospital/audit', { params })
