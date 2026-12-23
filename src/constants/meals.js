import { formatMoney } from '../utils/format.js'

// Mirrors the backend's services/hospital/{diet,meal}.service.js.

export const DIETS = { NORMAL: 'Normal', SOFT: 'Soft', LIQUID: 'Liquid', DIABETIC: 'Diabetic', LOW_SALT: 'Low salt', NOTHING: 'Nothing by mouth', OTHER: 'Other' }

/** "Soft", or for another one its own words. */
export const describeDiet = ({ diet, words }) => (diet === 'OTHER' ? words : DIETS[diet])

const foodName = (allergy) => `food-${allergy.id}`

/** One tick for each allergy on the record: the kitchen is told only of those to food. */
export const dietFields = (allergies) => [
  { name: 'diet', label: 'Diet', type: 'select', required: true, full: true, options: Object.entries(DIETS).map(([value, label]) => ({ value, label })) },
  { name: 'other', label: 'In words', required: true, full: true, maxLength: 120, when: (values) => values.diet === 'OTHER', hint: 'For example, No milk. The kitchen reads it' },
  { name: 'note', label: 'Note for the kitchen', full: true, maxLength: 255, hint: 'For example, Cut into small pieces. No diagnosis' },
  ...allergies.map((allergy) => ({ name: foodName(allergy), label: `The allergy to ${allergy.substance} is to food`, type: 'checkbox', full: true })),
]
/** One nobody has sorted yet counts as food until somebody says it isn't. */
export const dietValues = (current, allergies) => ({ ...current, ...Object.fromEntries(allergies.map((allergy) => [foodName(allergy), allergy.isFood !== false])) })
export const dietPayload = (values, allergies) => ({ diet: values.diet, other: values.other, note: values.note, ...(allergies.length && { foodAllergyIds: allergies.filter((allergy) => values[foodName(allergy)]).map(({ id }) => id) }) })

export const SERVED = { true: { label: 'Served', color: 'success' }, false: { label: 'Not taken', color: 'warning' } }

export const NOT_TAKEN_FIELDS = [{ name: 'note', label: 'Why', full: true, hint: 'Optional. For example, Asleep' }]
export const TAKE_BACK_FIELDS = [{ name: 'reason', label: 'Reason', full: true, hint: 'Optional' }]

export const mealTimeFields = (services) => [
  { name: 'name', label: 'Name', required: true, hint: 'For example, Breakfast' },
  { name: 'startsAt', label: 'Time', type: 'time', required: true },
  {
    name: 'serviceId',
    label: 'Price',
    type: 'select',
    full: true,
    options: [{ value: '', label: 'Free' }, ...services.map(({ id, name, price, isActive }) => ({ value: String(id), label: `${name}, ${formatMoney(price)}${isActive ? '' : ' (turned off)'}` }))],
    hint: 'From the price list. A served meal then goes onto the account of the stay',
  },
]
