const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const dateTimeFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

export const formatDate = (value) => (value ? dateFormat.format(new Date(value)) : '—')

export const formatDateTime = (value) => (value ? dateTimeFormat.format(new Date(value)) : '—')

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// Lakh grouping (1,50,000), as amounts are written in Nepal.
const moneyFormats = new Map()

/** "NPR 1,50,000", or "NPR 1,500.50" when there are paisa. */
export function formatMoney(amount, currency = 'NPR') {
  if (amount === null || amount === undefined || amount === '' || !Number.isFinite(Number(amount))) return '—'
  const value = Number(amount)
  const decimals = Number.isInteger(value) ? 0 : 2
  const key = `${currency}:${decimals}`
  if (!moneyFormats.has(key)) {
    moneyFormats.set(
      key,
      new Intl.NumberFormat('en-IN', { style: 'currency', currency, currencyDisplay: 'code', minimumFractionDigits: decimals, maximumFractionDigits: 2 }),
    )
  }
  return moneyFormats.get(key).format(value)
}

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** "150000" → "1,50,000", "<0.10" → "<0.10". Only the commas change: a result keeps the decimals the lab typed. */
export function groupDigits(value) {
  return String(value).replace(/^([<>]?\s*-?)(\d+)(?=\.\d+$|$)/, (whole, sign, digits) => sign + digits.replace(/\B(?=(\d{2})+\d$)/g, ','))
}
