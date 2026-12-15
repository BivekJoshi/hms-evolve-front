// Mirrors the backend's rules in services/platform/plan.service.js.

export const BILLING_CYCLES = {
  MONTHLY: { label: 'Monthly', per: 'month' },
  YEARLY: { label: 'Yearly', per: 'year' },
}

export const PLAN_STATUS = {
  true: { label: 'Offered', color: 'success' },
  false: { label: 'Turned off', color: 'default' },
}

export const MAX_PLAN_FEATURES = 20

/** The plan editor's fields (FormFieldGrid). `features` is one per line, sent as a list. */
export const PLAN_FIELDS = [
  { name: 'name', label: 'Plan name', required: true, hint: 'For example, Standard' },
  { name: 'code', label: 'Code', hint: 'Leave blank to make one from the name' },
  { name: 'priceMonthly', label: 'Monthly price', type: 'number', required: true, min: 0, step: 0.01 },
  { name: 'priceYearly', label: 'Yearly price', type: 'number', min: 0, step: 0.01, hint: 'Leave blank if it is not sold yearly' },
  { name: 'currency', label: 'Currency', hint: '3-letter code' },
  { name: 'maxUsers', label: 'Staff accounts', type: 'number', min: 1, hint: 'Leave blank for no limit' },
  { name: 'description', label: 'Short description', full: true, multiline: true, minRows: 2 },
  {
    name: 'features',
    label: "What's included",
    full: true,
    multiline: true,
    minRows: 4,
    hint: 'One per line. Shown on the plan card.',
  },
  { name: 'sortOrder', label: 'Display order', type: 'number', min: 0, hint: 'Lower numbers are shown first' },
]

/** The price of a plan for a billing cycle; null when it isn't sold that way. */
export const planPrice = (plan, cycle) => (cycle === 'YEARLY' ? plan.priceYearly : plan.priceMonthly)

/** How much a year costs less than twelve months, as a whole percentage; 0 if it doesn't. */
export function yearlySaving(plan) {
  if (plan.priceYearly === null || plan.priceYearly === undefined || !plan.priceMonthly) return 0
  const saving = 1 - plan.priceYearly / (plan.priceMonthly * 12)
  return saving > 0 ? Math.floor(saving * 100) : 0
}
