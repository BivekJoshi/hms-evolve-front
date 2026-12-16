/**
 * How a figure stands against the period before: "was NPR 40,000, up 12%". `say` writes
 * the figure as the page does. Nothing when there is no earlier period, or when it
 * says nothing because both were empty.
 */
export function describeChange(now, before, say = String) {
  if (before === undefined || before === null || now === null || (now === 0 && before === 0)) return undefined
  if (now === before) return 'same as before'
  // From zero, or through it, a percentage has no meaning.
  if (before <= 0 || now < 0) return `was ${say(before)}`
  const percent = Math.round((Math.abs(now - before) / before) * 100)
  const direction = now > before ? 'up' : 'down'
  return percent === 0 ? `was ${say(before)}` : `was ${say(before)}, ${direction} ${percent}%`
}
