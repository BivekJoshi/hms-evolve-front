import client from './client.js'

// Meals of admitted patients. A mark answers with the list it was made on.

const MEALS = '/hospital/meals'

export const getKitchenList = (params) => client.get(MEALS, { params }).then((data) => data.list)
export const markMeals = (values) => client.post(`${MEALS}/marks`, values)
export const takeBackMeal = ({ id, ...values }) => client.post(`${MEALS}/marks/${id}/cancel`, values)

export const listMealTimes = () => client.get(`${MEALS}/times`).then((data) => data.times)
/** The form gives the price it chose as text. Turning a meal on or off sends none. */
const toMealTime = ({ serviceId, ...values }) => ({ ...values, ...(serviceId !== undefined && { serviceId: Number(serviceId) || null }) })
export const createMealTime = (values) => client.post(`${MEALS}/times`, toMealTime(values))
export const updateMealTime = ({ id, ...values }) => client.put(`${MEALS}/times/${id}`, toMealTime(values))
