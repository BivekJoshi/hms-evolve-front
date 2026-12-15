/**
 * Judging a result while it is typed. The same rules as utils/labRange.js in the
 * backend, which decides what is stored. Change both together.
 */

/** "12.5", "1,50,000", "<0.1", ">100". Null when it isn't a number. */
export function readNumber(text) {
  const match = /^([<>]?)\s*(-?\d+(?:\.\d+)?)$/.exec(text.replace(/,/g, '').trim())
  return match && { sign: match[1], number: Number(match[2]) }
}

/** NORMAL, LOW, HIGH or UNUSUAL; null when there is nothing to judge by. */
export function judge(value, { isText, normalText, low, high }) {
  if (isText) {
    if (!normalText) return null
    return value.trim().toLowerCase() === normalText.trim().toLowerCase() ? 'NORMAL' : 'UNUSUAL'
  }
  const reading = readNumber(value)
  if (!reading || (low === null && high === null)) return null
  const { sign, number } = reading
  if (sign === '<') {
    if (low !== null && number <= low) return 'LOW'
    return (low === null || low <= 0) && (high === null || number <= high) ? 'NORMAL' : null
  }
  if (sign === '>') {
    if (high !== null && number >= high) return 'HIGH'
    return high === null && number >= low ? 'NORMAL' : null
  }
  if (low !== null && number < low) return 'LOW'
  return high !== null && number > high ? 'HIGH' : 'NORMAL'
}

/** So far from normal that a slipped decimal point is likelier than an illness: 1.25 for 12.5. */
export function isFarOff(value, { isText, low, high }) {
  const reading = isText ? null : readNumber(value)
  if (!reading) return false
  return (low > 0 && reading.number < low / 5) || (high > 0 && reading.number > high * 5)
}
