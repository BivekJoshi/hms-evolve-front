import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getSite, getWebsite, getWebsiteOverview, getWebsitePreview, publishWebsite, removeCover, saveCover, saveLinks, saveLook, saveWebsite, websiteListApi } from '../api/website.js'
import { SITE_SLUG } from '../config/env.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { hospitalDay } from '../utils/hospitalTime.js'
import { useAuth } from './useAuth.js'
import { useFreshQuery } from './useFreshQuery.js'
import { useMutationOnce } from './useMutationOnce.js'

/** The hospital whose address this is, as visitors see it. Nothing is asked at the site's own address. */
export function useSite() {
  const { data, error, refetch } = useQuery({
    queryKey: QUERY_KEYS.site(SITE_SLUG),
    queryFn: () => getSite(SITE_SLUG),
    enabled: SITE_SLUG !== null,
    staleTime: 30 * 1000, // what stands on it is also changed elsewhere: doctors, departments, the letterhead
    // While there is no page: look again whenever someone comes back to this tab. They may have put it online in another.
    // With one, only after midnight: it says who sees patients today.
    refetchOnWindowFocus: ({ state }) => (state.data?.page?.today.day === hospitalDay() ? false : 'always'),
  })
  return { site: data ?? null, isUnknown: error?.status === 404, error, retry: refetch }
}

export const useWebsite = () => useQuery({ queryKey: QUERY_KEYS.website, queryFn: getWebsite })
/** For the forms over it. */
export const useWebsiteToEdit = () => useFreshQuery({ queryKey: QUERY_KEYS.website, queryFn: getWebsite })

/** Asked again every time it is opened: it is there to show the last change. */
export const useWebsitePreview = () => useQuery({ queryKey: QUERY_KEYS.websitePreview, queryFn: getWebsitePreview, staleTime: 0 })

/** Whether visitors can see the page, and what would make it better. Asked again whenever someone comes back to this tab: they may have changed it in another. */
export const useWebsiteOverview = () => useQuery({ queryKey: QUERY_KEYS.websiteOverview, queryFn: getWebsiteOverview, staleTime: 0, refetchOnWindowFocus: 'always' })

/** The page as visitors see it, in case this tab was there before: it is read again the next time it is opened. */
export const forgetSite = (queryClient) => {
  for (const key of [QUERY_KEYS.site(SITE_SLUG), ['site-content']]) queryClient.invalidateQueries({ queryKey: key })
}

/** The address and the colours are also part of the session: it takes the person there, and shows the colours, when they change. */
function useWebsiteChange(mutationFn) {
  const queryClient = useQueryClient()
  const { hospital, refreshSession } = useAuth()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ website }) => {
      queryClient.setQueryData(QUERY_KEYS.website, website)
      queryClient.setQueryData(QUERY_KEYS.websiteOverview, (overview) => overview && { ...overview, isPublished: website.isPublished }) // at once; the rest follows
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.websiteOverview })
      forgetSite(queryClient)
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
  const onSuccess = ({ entries }) => {
    queryClient.setQueryData(queryKey, entries)
    forgetSite(queryClient)
  }
  return {
    query: useQuery({ queryKey, queryFn: api.list }),
    add: useMutationOnce({ mutationFn: api.add, onSuccess }),
    edit: useMutationOnce({ mutationFn: api.edit, onSuccess }),
    show: useMutationOnce({ mutationFn: api.show, onSuccess }),
    remove: useMutationOnce({ mutationFn: api.remove, onSuccess }),
    order: useMutationOnce({ mutationFn: api.order, onSuccess }),
  }
}
