import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  followIncident,
  getComplaint,
  getComplaintOptions,
  getIncident,
  getIncidentFigures,
  getIncidentOptions,
  listComplaints,
  listIncidents,
  listMyIncidents,
  reportIncident,
  takeComplaint,
  writeOnComplaint,
} from '../api/incidents.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

export const useIncidentOptions = () => useQuery({ queryKey: QUERY_KEYS.incidents('options'), queryFn: getIncidentOptions })
export const useMyIncidents = (params) => useQuery({ queryKey: QUERY_KEYS.incidents('mine', params), queryFn: () => listMyIncidents(params), placeholderData: keepPreviousData, staleTime: 0 })
export const useIncidents = (params, { enabled = true } = {}) =>
  useQuery({ queryKey: QUERY_KEYS.incidents('list', params), queryFn: () => listIncidents(params), placeholderData: keepPreviousData, staleTime: 0, enabled })
export const useIncidentFigures = () => useQuery({ queryKey: QUERY_KEYS.incidents('figures'), queryFn: getIncidentFigures, staleTime: 0 })
export const useIncident = (id) => useQuery({ queryKey: QUERY_KEYS.incidents('one', String(id)), queryFn: () => getIncident(id), staleTime: 0, gcTime: 0 })

export const useComplaints = (params, { enabled = true } = {}) =>
  useQuery({ queryKey: QUERY_KEYS.complaints('list', params), queryFn: () => listComplaints(params), placeholderData: keepPreviousData, staleTime: 0, enabled })
export const useComplaintOptions = () => useQuery({ queryKey: QUERY_KEYS.complaints('options'), queryFn: getComplaintOptions })
export const useComplaint = (id) => useQuery({ queryKey: QUERY_KEYS.complaints('one', String(id)), queryFn: () => getComplaint(id), staleTime: 0, gcTime: 0 })

function useChange(mutationFn, touched) {
  const queryClient = useQueryClient()
  return useMutationOnce({ mutationFn, onSettled: () => touched.forEach((name) => queryClient.invalidateQueries({ queryKey: [name] })) })
}

export const useReportIncident = () => useChange(reportIncident, ['incidents'])
export const useFollowIncident = () => useChange(followIncident, ['incidents', 'tasks'])
export const useTakeComplaint = () => useChange(takeComplaint, ['complaints', 'incidents'])
export const useWriteOnComplaint = () => useChange(writeOnComplaint, ['complaints'])
