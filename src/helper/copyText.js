/**
 * Copies text and answers whether it worked. Without https, as on a hospital's own
 * server, a page has no clipboard: there the browser's older way of copying is used.
 */
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const put = (event) => {
      event.clipboardData.setData('text/plain', text)
      event.preventDefault()
    }
    document.addEventListener('copy', put, { once: true })
    const copied = document.execCommand('copy')
    document.removeEventListener('copy', put)
    return copied
  }
}
