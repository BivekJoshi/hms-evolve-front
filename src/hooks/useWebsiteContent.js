import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import * as api from '../api/website.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { LINK_PARTS } from '../constants/siteSections.js'
import { useFreshQuery } from './useFreshQuery.js'
import { useMutationOnce } from './useMutationOnce.js'
import { forgetSite } from './useWebsite.js'

// Pages

/** `{ pages, starters }`: those there are, and the ready-made ones that can be added. */
export const usePages = () => useQuery({ queryKey: QUERY_KEYS.websitePages, queryFn: api.getPages })
export const usePage = (id) => useFreshQuery({ queryKey: QUERY_KEYS.websitePageOf(id), queryFn: () => api.getPage(id) })

function usePageChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ page }) => {
      if (page) queryClient.setQueryData(QUERY_KEYS.websitePageOf(page.id), page)
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.websitePages, exact: true })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.websiteOverview })
      forgetSite(queryClient)
    },
  })
}
export const useAddPage = () => usePageChange(api.addPage)
export const useAddStarters = () => usePageChange(api.addStarters)
export const useSavePage = () => usePageChange(api.savePage)
export const usePublishPage = () => usePageChange(api.publishPage)
export const useUnpublishPage = () => usePageChange(api.unpublishPage)
export const useRestorePage = () => usePageChange(api.restorePage)
export const useRemovePage = () => usePageChange(api.removePage)

/** What a link or a menu can lead to: the parts of the front page, and the hospital's own pages once `isRead`. */
export function useLinkTargets() {
  const { data } = usePages()
  const pages = (data?.pages ?? []).filter((page) => !page.isHome)
  const targets = [
    ...LINK_PARTS.map((part) => ({ ...part, group: 'On your web page' })),
    ...pages.map(({ id, title, isPublished }) => ({ value: `page:${id}`, label: isPublished ? title : `${title} (not published yet)`, group: 'Your pages' })),
  ]
  return { targets, isRead: Boolean(data) }
}

// Everything else is a list that is read again after a change

function useListChange(mutationFn, queryKey) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ post }) => {
      if (post) queryClient.setQueryData(QUERY_KEYS.websitePost(post.id), post)
      queryClient.invalidateQueries({ queryKey })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.websiteOverview })
      forgetSite(queryClient)
    },
  })
}
const everyPageOf = (key) => key({}).slice(0, -1)

export const usePosts = (params) => useQuery({ queryKey: QUERY_KEYS.websitePosts(params), queryFn: () => api.getPosts(params), placeholderData: keepPreviousData })
/** Nothing is asked for a new one, which has no id yet. */
export const usePost = (id) => useFreshQuery({ queryKey: QUERY_KEYS.websitePost(id), queryFn: () => api.getPost(id), enabled: Boolean(id) })
export const useSavePost = () => useListChange(api.savePost, everyPageOf(QUERY_KEYS.websitePosts))
export const useRemovePost = () => useListChange(api.removePost, everyPageOf(QUERY_KEYS.websitePosts))

export const useSiteFiles = () => useQuery({ queryKey: QUERY_KEYS.websiteFiles, queryFn: api.getFiles })
export const useAddFile = () => useListChange(api.addFile, QUERY_KEYS.websiteFiles)
export const useSaveFile = () => useListChange(api.saveFile, QUERY_KEYS.websiteFiles)
export const useRemoveFile = () => useListChange(api.removeFile, QUERY_KEYS.websiteFiles)

export const useMessages = (params) => useQuery({ queryKey: QUERY_KEYS.websiteMessages(params), queryFn: () => api.getMessages(params), placeholderData: keepPreviousData })
export const useAnswerMessage = () => useListChange(api.answerMessage, everyPageOf(QUERY_KEYS.websiteMessages))
export const useRemoveMessage = () => useListChange(api.removeMessage, everyPageOf(QUERY_KEYS.websiteMessages))
