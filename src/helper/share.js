import { hospitalDay, ownMonthOf } from '../utils/hospitalTime.js'

/** What an address asks for: a payroll, or days; without either this month up to today. */
export function toSharePeriod(searchParams) {
  const payrollId = searchParams.get('payrollId')
  if (payrollId) return { payrollId }
  const today = hospitalDay()
  return { from: searchParams.get('from') ?? ownMonthOf(today).from, to: searchParams.get('to') ?? today }
}
