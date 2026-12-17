/**
 * The ready-made designs of a hospital's page, by the backend's names (SiteDesign). Each
 * loads by itself, with its typefaces, and says:
 *
 * theme          its type and shapes (theme/theme.js)
 * isAlwaysDark   whatever the visitor and the hospital chose
 * page, header   what differs about the page as a whole, and the bar at the top
 * section        how a part of the page stands on its ground (SiteSection.jsx)
 * card           around something that stands by itself: a piece of news, a service
 * Hero           the top of the front page: its picture and, where it names doctors, who sees patients today
 * Doctor         one doctor, and `doctors`, how they stand together
 */
const LOADERS = {
  BOARD: () => import('./board/index.js'),
  JOURNAL: () => import('./journal/index.js'),
  NIGHT: () => import('./night/index.js'),
  GARDEN: () => import('./garden/index.js'),
}

const loaded = new Map()

/** The same promise every time, so that a component can wait for it with use(). */
export function loadDesign(name) {
  if (!loaded.has(name)) {
    const loading = LOADERS[name]().then((module) => module.default)
    loading.catch(() => loaded.delete(name)) // asked again next time
    loaded.set(name, loading)
  }
  return loaded.get(name)
}
