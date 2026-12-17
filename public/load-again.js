// When the connection breaks off while the app itself is still loading, its page stays empty for good.
// So the words in index.html come at once, and the page loads once more by itself: when the
// connection is back, and once a minute at most.
addEventListener(
  'error',
  ({ target }) => {
    if (target.type !== 'module') return // a picture, or a mistake inside the app, which has a screen for it
    document.documentElement.classList.add('not-loaded')
    try {
      if (Date.now() - Number(sessionStorage.getItem('loadedAgain')) < 60 * 1000) return
      sessionStorage.setItem('loadedAgain', String(Date.now()))
    } catch {
      return // Nothing can be remembered: it would go round and round.
    }
    const loadAgain = () => location.reload()
    if (navigator.onLine) setTimeout(loadAgain, 1000)
    else addEventListener('online', loadAgain, { once: true })
  },
  true,
)
