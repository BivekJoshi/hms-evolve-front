import client from './client.js'
import { toBody } from './formBody.js'
import { API_BASE_URL } from '../config/env.js'

const at = '/hospital/hr'

export const getMyWork = () => client.get(`${at}/me`).then((data) => data.work)
export const getMyClock = () => client.get(`${at}/me/clock`).then((data) => data.clock)
export const pressClock = (values) => client.post(`${at}/me/clock`, values)
export const pressBreak = (values) => client.post(`${at}/me/break`, values)
export const saveReport = (values) => client.put(`${at}/me/report`, values)
/** A month of days at work: one's own, or those of `personId`. */
export const getWorkDays = ({ personId, month }) => client.get(personId ? `${at}/people/${personId}/reports` : `${at}/me/reports`, { params: { month } }).then((data) => data.reports)
export const getReports = (day) => client.get(`${at}/reports`, { params: { day } }).then((data) => data.reports)
export const askLeave = (values) => client.post(`${at}/me/leave`, values)
export const cancelMyLeave = ({ id }) => client.post(`${at}/me/leave/${id}/cancel`)
export const addNote = (values) => client.post(`${at}/me/notes`, values)
export const saveNote = ({ id, ...values }) => client.put(`${at}/me/notes/${id}`, values)
export const deleteNote = ({ id }) => client.delete(`${at}/me/notes/${id}`)

export const getPerson = (id) => client.get(`${at}/people/${id}`).then((data) => data.person)
export const saveJob = ({ id, ...values }) => client.put(`${at}/people/${id}/job`, values)
export const addSalary = ({ id, ...values }) => client.post(`${at}/people/${id}/salaries`, values)
export const saveAllowance = ({ id, ...values }) => client.put(`${at}/people/${id}/allowance`, values)
export const getRunningOut = () => client.get(`${at}/running-out`).then((data) => data.papers)
export const addStaffPaper = ({ id, ...values }) => client.post(`${at}/people/${id}/papers`, toBody(values))
export const removeStaffPaper = ({ id, paperId }) => client.delete(`${at}/people/${id}/papers/${paperId}`)
// Opened in a new tab; the session cookie goes with it.
export const staffPaperUrl = (id, paperId) => `${API_BASE_URL}${at}/people/${id}/papers/${paperId}`

export const listLeaveTypes = () => client.get(`${at}/leave-types`).then((data) => data.leaveTypes)
export const createLeaveType = (values) => client.post(`${at}/leave-types`, values)
export const updateLeaveType = ({ id, ...values }) => client.patch(`${at}/leave-types/${id}`, values)
export const listLeave = (params) => client.get(`${at}/leave`, { params })
export const writeLeave = (values) => client.post(`${at}/leave`, values)
export const decideLeave = ({ id, ...values }) => client.post(`${at}/leave/${id}/decide`, values)
export const cancelLeave = ({ id }) => client.post(`${at}/leave/${id}/cancel`)

export const getRoster = (day) => client.get(`${at}/roster`, { params: { day } }).then((data) => data.roster)
export const addShifts = (values) => client.post(`${at}/roster`, values)
export const copyWeek = (values) => client.post(`${at}/roster/copy`, values)
export const removeShift = ({ id }) => client.delete(`${at}/roster/${id}`)

export const getAttendance = (day) => client.get(`${at}/attendance`, { params: { day } }).then((data) => data.attendance)
export const getAttendanceSheet = (params) => client.get(`${at}/attendance/sheet`, { params }).then((data) => data.sheet)
export const addAttendance = (values) => client.post(`${at}/attendance`, values)
export const correctAttendance = ({ id, ...values }) => client.post(`${at}/attendance/${id}/correct`, values)

export const listPayrolls = (params) => client.get(`${at}/payroll`, { params })
export const getPayroll = (id) => client.get(`${at}/payroll/${id}`).then((data) => data.payroll)
export const startPayroll = (values) => client.post(`${at}/payroll`, values)
export const refreshPayroll = ({ id }) => client.post(`${at}/payroll/${id}/refresh`)
export const saveExtras = ({ id, staffId, extras }) => client.put(`${at}/payroll/${id}/people/${staffId}`, { extras })
export const finishPayroll = ({ id }) => client.post(`${at}/payroll/${id}/finish`)
export const cancelPayroll = ({ id, ...values }) => client.post(`${at}/payroll/${id}/cancel`, values)
export const paySalaries = ({ id, ...values }) => client.post(`${at}/payroll/${id}/payments`, values)
export const cancelSalaryPayment = ({ id, paymentId, ...values }) => client.post(`${at}/payroll/${id}/payments/${paymentId}/cancel`, values)

// The doctors' share of the fees. `params` are the days (`from`, `to`) or a `payrollId`.

export const setShareTerms = ({ id, ...values }) => client.post(`${at}/people/${id}/share-terms`, values)
export const listShares = (params) => client.get(`${at}/shares`, { params }).then((data) => data.shares)
export const getShareOf = (id, params) => client.get(`${at}/people/${id}/share`, { params }).then((data) => data.statement)
/** Null for somebody who has never had one. */
export const getMyShare = (params) => client.get(`${at}/me/share`, { params }).then((data) => data.statement)
export const getSharesFile = ({ name: _name, ...params }) => client.get(`${at}/shares/file`, { params })
