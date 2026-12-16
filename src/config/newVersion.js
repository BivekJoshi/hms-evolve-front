const KEY = 'reloadedForNewVersion'
const A_MINUTE = 60 * 1000

/**
 * A new version replaces the files of the old one, so a page left open since then
 * can't open the next page any more. Loading it again brings the new version. Once
 * a minute at most: if a file is missing for another reason, the error screen shows.
 */
export function reloadForNewVersion() {
  window.addEventListener('vite:preloadError', () => {
    const last = Number(sessionStorage.getItem(KEY))
    if (!navigator.onLine || Date.now() - last < A_MINUTE) return
    sessionStorage.setItem(KEY, String(Date.now()))
    window.location.reload()
  })
}
