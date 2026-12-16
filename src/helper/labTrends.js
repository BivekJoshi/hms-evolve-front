/** Only what is a number and nothing else: "13.5", and not "1+" or "<0.1". */
const toNumber = (value) => (/^-?\d+(\.\d+)?$/.test(value.trim()) ? Number(value) : null)

/**
 * What was measured more than once in a patient's lab orders (newest first), each with its
 * points, the oldest first: `{ key, label, unit, normal, points: [{ id, at, value, flag, isCritical }] }`.
 * What is normal is as the latest report says. The same value in another unit is another line.
 */
export function labTrends(orders) {
  const trends = new Map()
  for (const order of orders) {
    for (const test of order.tests) {
      for (const { name, value, unit, low, high, flag, isCritical } of test.report?.results ?? []) {
        const number = toNumber(value)
        if (number === null) continue
        const key = [test.name, name, unit].join('|')
        if (!trends.has(key)) trends.set(key, { key, label: name === test.name ? name : `${name} (${test.name})`, unit: unit ?? '', normal: { low, high }, points: [] })
        trends.get(key).points.push({ id: test.id, at: sampledAt(order, test), value: number, flag, isCritical })
      }
    }
  }
  return [...trends.values()]
    .filter((trend) => trend.points.length > 1)
    .map((trend) => ({ ...trend, points: trend.points.toSorted((a, b) => Date.parse(a.at) - Date.parse(b.at)) }))
    .toSorted((a, b) => b.points.length - a.points.length || a.label.localeCompare(b.label))
}

/** When the blood was drawn says more than when the lab wrote it down. */
const sampledAt = (order, test) => order.samples.find((sample) => sample.type === test.sample && !sample.rejectedAt)?.takenAt ?? test.report.createdAt
