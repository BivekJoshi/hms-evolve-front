import { PAYMENT_METHODS } from './billing.js'
import { formatMinutes } from '../utils/format.js'

// Mirrors the backend's rules in services/hospital/{employment,leave,roster,attendance,workReport,payroll}.service.js.

const toOptions = (labels) => Object.entries(labels).map(([value, label]) => ({ value, label }))

export const EMPLOYMENT_KINDS = { FULL_TIME: 'Full time', PART_TIME: 'Part time', CONTRACT: 'Contract' }

export const PAY_BASIS = { MONTHLY: 'A month', DAILY: 'A day', HOURLY: 'An hour' }
export const PER_BASIS = { MONTHLY: 'a month', DAILY: 'a day', HOURLY: 'an hour' }

export const PAY_LINE_KINDS = { EARNING: 'Added', DEDUCTION: 'Taken off', EMPLOYER: 'Paid by the hospital on top' }

export const LEAVE_STATUS = {
  ASKED: { label: 'Waiting', color: 'warning' },
  APPROVED: { label: 'Approved', color: 'success' },
  REFUSED: { label: 'Refused', color: 'error' },
  CANCELLED: { label: 'Cancelled', color: 'default' },
}

export const PAYROLL_STATUS = {
  DRAFT: { label: 'Draft', color: 'warning' },
  FINAL: { label: 'Finished', color: 'success' },
  CANCELLED: { label: 'Cancelled', color: 'default' },
}

export const jobFields = (departments) => [
  { name: 'jobTitle', label: 'Job title', required: true, hint: 'For example, Ward nurse' },
  { name: 'staffNo', label: 'Staff number', hint: 'If your hospital uses one' },
  { name: 'kind', label: 'Employed', type: 'select', required: true, options: toOptions(EMPLOYMENT_KINDS) },
  { name: 'departmentId', label: 'Department', type: 'select', options: [{ value: '', label: 'None' }, ...departments.map(({ id, name }) => ({ value: String(id), label: name }))] },
  { name: 'joinedOn', label: 'First day', type: 'date', required: true },
  { name: 'leftOn', label: 'Last day', type: 'date', hint: 'When they leave. Pay stops after it' },
  { name: 'licenceNo', label: 'Licence number', hint: 'Such as a nursing or medical council number' },
  { name: 'licenceUntil', label: 'Licence runs out', type: 'date' },
  { name: 'panNo', label: 'PAN' },
  { name: 'bankName', label: 'Bank' },
  { name: 'bankAccount', label: 'Account number' },
  { name: 'emergencyContact', label: 'Emergency contact', hint: 'Name and phone' },
  { name: 'note', label: 'Note', full: true },
]

export const LEAVE_TYPE_FIELDS = [
  { name: 'name', label: 'Name', required: true, full: true, hint: 'For example, Home leave' },
  { name: 'daysPerYear', label: 'Days a year', type: 'number', min: 0, step: 0.5, hint: 'Leave empty if there is no limit' },
  { name: 'isPaid', label: 'Paid', type: 'select', required: true, options: [{ value: 'true', label: 'Yes' }, { value: 'false', label: 'No, it comes off the salary' }] },
]

/** A leave form. `types` are those in use. */
export const leaveFields = (types) => [
  { name: 'leaveTypeId', label: 'Kind of leave', type: 'select', required: true, full: true, options: types.filter((type) => type.isActive).map(({ id, leaveTypeId, name }) => ({ value: String(id ?? leaveTypeId), label: name })) },
  { name: 'fromDay', label: 'First day', type: 'date', required: true },
  { name: 'toDay', label: 'Last day', type: 'date', hint: 'Leave empty for one day' },
  { name: 'isHalfDay', label: 'How much', type: 'select', required: true, full: true, options: [{ value: 'false', label: 'Whole days' }, { value: 'true', label: 'Half a day' }] },
  { name: 'reason', label: 'Reason', full: true },
]

export const leavePayload = ({ leaveTypeId, isHalfDay, ...values }) => ({ ...values, leaveTypeId: Number(leaveTypeId), isHalfDay: isHalfDay === 'true' })

export const STAFF_PAPER_KINDS = {
  REGISTRATION: 'Council registration',
  QUALIFICATION: 'Degree or certificate',
  TRAINING: 'Training',
  CONTRACT: 'Contract',
  IDENTITY: 'Identity paper',
  INSURANCE: 'Insurance',
  OTHER: 'Other',
}

export const STAFF_PAPER_FIELDS = [
  { name: 'kind', label: 'Kind of paper', type: 'select', options: toOptions(STAFF_PAPER_KINDS), required: true },
  { name: 'validUntil', label: 'Valid until', type: 'date', hint: 'Leave empty if it never runs out' },
  { name: 'title', label: 'Title', required: true, full: true, hint: 'For example, Nepal Nursing Council certificate' },
  { name: 'note', label: 'Note', full: true },
  { name: 'file', label: 'Choose a file', type: 'file', required: true, full: true, hint: 'A photo or PDF' },
]

export const REFUSE_FIELDS = [{ name: 'note', label: 'Why', required: true, full: true, hint: 'They will see it' }]
export const ALLOWANCE_FIELDS = [{ name: 'days', label: 'Days this year', type: 'number', min: 0, step: 0.5, full: true, hint: 'Leave empty to use the number for everyone' }]

export const ATTENDANCE_FIELDS = [
  { name: 'cameAt', label: 'Came', type: 'datetime-local', required: true },
  { name: 'leftAt', label: 'Left', type: 'datetime-local', hint: 'Leave empty if they are still here' },
  { name: 'breakMinutes', label: 'Break, in minutes', type: 'number', min: 0, full: true, hint: 'It does not count as time worked' },
  { name: 'note', label: 'Why it is written by hand', required: true, full: true, hint: 'For example, Forgot to press the button' },
]
export const CANCEL_REASON_FIELDS = [{ name: 'reason', label: 'Reason', required: true, full: true }]

export const PERIOD_FIELDS = [
  { name: 'fromDay', label: 'First day', type: 'date', required: true },
  { name: 'toDay', label: 'Last day', type: 'date', required: true },
]

export const PAY_SALARY_FIELDS = [
  { name: 'paidOn', label: 'Paid on', type: 'date', required: true },
  { name: 'method', label: 'Paid by', type: 'select', required: true, options: toOptions(PAYMENT_METHODS) },
  { name: 'reference', label: 'Reference', full: true, hint: 'Cheque or transfer number' },
]

export const DAY_RATINGS = {
  SMOOTH: { label: 'Went well', color: 'success' },
  OK: { label: 'All right', color: 'default' },
  DIFFICULT: { label: 'Difficult', color: 'warning' },
}

/** A report as its form holds it. */
export const toReportValues = (report) => ({ text: report?.text ?? '', blocker: report?.blocker ?? '', rating: report?.rating ?? null })

/** "7 h 40 min, break 25 min" */
export const sayTimes = ({ workedMinutes, breakMinutes }) => [formatMinutes(workedMinutes), breakMinutes > 0 && `break ${formatMinutes(breakMinutes)}`].filter(Boolean).join(', ')

/** "1 day", "2.5 days" */
export const sayDays = (days) => `${days} ${days === 1 ? 'day' : 'days'}`

export const NOTE_FIELDS = [
  { name: 'text', label: 'Note', required: true, full: true, multiline: true, minRows: 4 },
  { name: 'isPinned', label: 'Keep at the top', type: 'checkbox', full: true },
]
