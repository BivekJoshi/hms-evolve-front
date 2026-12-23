
// Allowances and deductions while they are typed (components/hr/PayLines.jsx).

import { newRequestKey } from './billMath.js'

/** Lines from the server, as the form keeps them. */
export const toPayLines = (lines) => lines.map((line) => ({ ...line, key: newRequestKey(), amount: String(line.amount), unit: line.isPercent ? 'PERCENT' : 'MONEY' }))

/** The lines as the server takes them. `withPercent`: whether a line can be part of the basic pay. */
export const fromPayLines = (lines, withPercent) => lines.map(({ name, kind, amount, unit }) => ({ name, kind, amount: Number(amount), ...(withPercent && { isPercent: unit === 'PERCENT' }) }))
