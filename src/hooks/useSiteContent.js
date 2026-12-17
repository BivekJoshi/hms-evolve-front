import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useSiteView } from './useSiteView.js'

/** What stands behind the front page: a written "page" or a "post" by its slug, or a page of the "news" by its number. A preview is asked again every time. */
export function useSiteContent(kind, slug) {
  const { source } = useSiteView()
  const read = { page: source.readPage, news: source.readNews, post: source.readPost }[kind]
  return useQuery({ queryKey: QUERY_KEYS.siteContent(source.key, kind, slug), queryFn: () => read(slug), staleTime: source.key === 'preview' ? 0 : 5 * 60 * 1000 })
}
