const TEXTS = ['name', 'unit', 'normalText', 'criticalText']
const LIMITS = ['menLow', 'menHigh', 'womenLow', 'womenHigh', 'childLow', 'childHigh', 'criticalLow', 'criticalHigh']

let lastKey = 0

/** A row for the test editor. `key` only tells rows apart on screen. */
export function newPart(from) {
  lastKey += 1
  return { key: lastKey, isText: from?.isText ?? false, ...Object.fromEntries([...TEXTS, ...LIMITS].map((field) => [field, String(from?.[field] ?? '')])) }
}

/** The parts as they are sent. */
export const toParts = (parts) => parts.map((part) => Object.fromEntries(Object.entries(part).filter(([field]) => field !== 'key')))
