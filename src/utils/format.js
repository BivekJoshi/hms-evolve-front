import { formatPastDay, formatPastMoment } from './hospitalTime.js'

/** "15 Dec 2026", and with the time "15 Dec 2026, 9:30 AM"; a dash when there is none. */
export const formatDate = (value) => (value ? formatPastDay(value) : '—')
export const formatDateTime = (value) => (value ? formatPastMoment(value) : '—')

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// Lakh grouping (1,50,000), as amounts are written in Nepal.
const moneyFormats = new Map()

/** "NPR 1,50,000", or "NPR 1,500.50" when there are paisa. */
export function formatMoney(amount, currency = 'NPR', mostDecimals = 2) {
  if (amount === null || amount === undefined || amount === '' || !Number.isFinite(Number(amount))) return '—'
  const value = Number(amount)
  const decimals = Number.isInteger(value) ? 0 : 2
  const key = `${currency}:${decimals}:${mostDecimals}`
  if (!moneyFormats.has(key)) {
    moneyFormats.set(
      key,
      new Intl.NumberFormat('en-IN', { style: 'currency', currency, currencyDisplay: 'code', minimumFractionDigits: decimals, maximumFractionDigits: mostDecimals }),
    )
  }
  return moneyFormats.get(key).format(value)
}

/** What one was bought for, which may be finer than a paisa: "NPR 1.2345". */
export const formatUnitCost = (cost) => formatMoney(cost, 'NPR', 4)

/** An amount that may be below nothing: "− NPR 1,500". */
export const signedMoney = (amount) => `${amount < 0 ? '− ' : ''}${formatMoney(Math.abs(amount))}`

/** 45 → "45 min", 80 → "1 h 20 min", 1560 → "1 day 2 h". */
export function formatMinutes(minutes) {
  if (minutes === null || minutes === undefined) return '—'
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return minutes % 60 ? `${hours} h ${minutes % 60} min` : `${hours} h`
  const days = Math.floor(hours / 24)
  return `${days === 1 ? '1 day' : `${days} days`}${hours % 24 ? ` ${hours % 24} h` : ''}`
}

export const EMAIL_PATTERN = /^[^\s@,;:<>()[\]"\\]+@[^\s@,;:<>()[\]"\\]+\.[^\s@,;:<>()[\]"\\]+$/

/** "150000" → "1,50,000", "<0.10" → "<0.10". Only the commas change: a result keeps the decimals the lab typed. */
export function groupDigits(value) {
  return String(value).replace(/^([<>]?\s*-?)(\d+)(?=\.\d+$|$)/, (whole, sign, digits) => sign + digits.replace(/\B(?=(\d{2})+\d$)/g, ','))
}

/** With Nepali digits written as ordinary ones. */
export const toPlainDigits = (text) => text.replace(/[०-९]/g, (digit) => digit.codePointAt(0) - 0x0966)
