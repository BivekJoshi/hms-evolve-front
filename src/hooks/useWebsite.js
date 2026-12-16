import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getSite, getWebsite, getWebsiteOverview, getWebsitePreview, publishWebsite, removeCover, saveCover, saveLinks, saveLook, saveWebsite, websiteListApi } from '../api/website.js'
import { SITE_SLUG } from '../config/env.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useAuth } from './useAuth.js'
import { useMutationOnce } from './useMutationOnce.js'

/** The hospital whose address this is, as visitors see it. Nothing is asked at the site's own address. */
export function useSite() {
  const { data, error, refetch } = useQuery({ queryKey: QUERY_KEYS.site(SITE_SLUG), queryFn: () => getSite(SITE_SLUG), enabled: SITE_SLUG !== null, staleTime: 5 * 60 * 1000 })
  return { site: data ?? null, isUnknown: error?.status === 404, error, retry: refetch }
}

export const useWebsite = () => useQuery({ queryKey: QUERY_KEYS.website, queryFn: getWebsite })

/** Asked again every time it is opened: it is there to show the last change. */
export const useWebsitePreview = () => useQuery({ queryKey: QUERY_KEYS.websitePreview, queryFn: getWebsitePreview, staleTime: 0 })

/** What is done, and what is left to do, before the page is worth showing. */
export const useWebsiteOverview = () => useQuery({ queryKey: QUERY_KEYS.websiteOverview, queryFn: getWebsiteOverview, staleTime: 0 })

/** The address and the colours are also part of the session: it takes the person there, and shows the colours, when they change. */
function useWebsiteChange(mutationFn) {
  const queryClient = useQueryClient()
  const { hospital, refreshSession } = useAuth()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ website }) => {
      queryClient.setQueryData(QUERY_KEYS.website, website)
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.websiteOverview })
      const isSame = ['color', 'accent', 'themeMode'].every((name) => website[name] === hospital.website?.[name])
      if (website.slug !== hospital.slug || !isSame) refreshSession()
    },
  })
}

export const useSaveWebsite = () => useWebsiteChange(saveWebsite)
export const useSaveLook = () => useWebsiteChange(saveLook)
export const useSaveLinks = () => useWebsiteChange(saveLinks)
export const usePublishWebsite = () => useWebsiteChange(publishWebsite)
export const useSaveCover = () => useWebsiteChange(saveCover)
export const useRemoveCover = () => useWebsiteChange(removeCover)

const APIS = { faqs: websiteListApi('faqs'), testimonials: websiteListApi('testimonials') }

/** "faqs" or "testimonials": the list, and what can be done with it. */
export function useWebsiteList(name) {
  const queryClient = useQueryClient()
  const api = APIS[name]
  const queryKey = QUERY_KEYS.websiteList(name)
  const onSuccess = ({ entries }) => queryClient.setQueryData(queryKey, entries)
  return {
    query: useQuery({ queryKey, queryFn: api.list }),
    add: useMutationOnce({ mutationFn: api.add, onSuccess }),
    edit: useMutationOnce({ mutationFn: api.edit, onSuccess }),
    show: useMutationOnce({ mutationFn: api.show, onSuccess }),
    remove: useMutationOnce({ mutationFn: api.remove, onSuccess }),
    order: useMutationOnce({ mutationFn: api.order, onSuccess }),
  }
}
