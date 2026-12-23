/**
 * A cell as Excel expects it. Text that would start a formula is kept as text, and so
 * is an account number: Excel would drop the zeros it begins with and round its end.
 */
function cell(value) {
  if (typeof value === 'string' && /^(0\d+|\d{12,})$/.test(value)) return `"=""${value}"""`
  const text = typeof value === 'string' && /^[=+\-@\t\r]/.test(value) ? `'${value}` : String(value ?? '')
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

/** Save rows as a file Excel opens. `rows` are lists of cells, the headings first. */
export const downloadCsv = (fileName, rows) => saveTextFile(fileName, rows.map((row) => row.map(cell).join(',')).join('\r\n'))

/** Save text as a file Excel opens. */
export function saveTextFile(fileName, text) {
  // The mark at the start tells Excel the file is UTF-8, so Nepali names survive. A server's text may have it already.
  const url = URL.createObjectURL(new Blob([`\uFEFF${text.replace(/^\uFEFF/, '')}`], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
}
