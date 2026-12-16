import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { addRecordAllergy, changeRecord, getRecord, getRecordFilters, listColleagues, listRecords, listReferrals, removePhoto, removeRecordAllergy, savePhoto } from '../api/records.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useFormDialog } from './useFormDialog.js'
import { useMutationOnce } from './useMutationOnce.js'

export const useRecords = (params, { enabled = true } = {}) =>
  useQuery({ queryKey: QUERY_KEYS.records(params), queryFn: () => listRecords(params), placeholderData: keepPreviousData, enabled })

/** Changes rarely, so it is kept for a while. */
export const useRecordFilters = () => useQuery({ queryKey: QUERY_KEYS.recordFilters, queryFn: getRecordFilters, staleTime: 5 * 60 * 1000 })

/** Read afresh each time, and not kept after the page closes: medical details shouldn't linger. */
export const useRecord = (patientId) =>
  useQuery({ queryKey: QUERY_KEYS.record(patientId), queryFn: () => getRecord(patientId), staleTime: 0, gcTime: 0 })

export const useReferrals = (params) =>
  useQuery({ queryKey: QUERY_KEYS.referrals(params), queryFn: () => listReferrals(params), placeholderData: keepPreviousData })

export const useColleagues = (enabled) => useQuery({ queryKey: QUERY_KEYS.colleagues, queryFn: listColleagues, enabled })

/** What a change here can alter elsewhere: a death cancels bookings, a referral moves between lists. */
const TOUCHED = [['records', 'list'], ['referrals'], ['patients'], ['appointments'], ['admissions'], ['visit'], ['ward-board']]

function useChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ record }) => {
      queryClient.setQueryData(QUERY_KEYS.record(record.patient.id), record)
      for (const queryKey of TOUCHED) queryClient.invalidateQueries({ queryKey })
    },
  })
}

export const useAddRecordAllergy = () => useChange(addRecordAllergy)
export const useRemoveRecordAllergy = () => useChange(removeRecordAllergy)
export const useSavePhoto = () => useChange(savePhoto)
export const useRemovePhoto = () => useChange(removePhoto)

/**
 * The short forms of a patient's record. `ask({ title, fields, change, … })` shows
 * one; `change(values)` says what is sent: `{ part, values, method }`.
 */
export function useRecordForms(patientId) {
  const { open, ...dialogs } = useFormDialog({ change: useChange(changeRecord) })
  const ask = ({ change, ...form }) => open('change', { fields: [], ...form, toPayload: (values) => ({ patientId, ...change(values) }) })
  return { ask, dialogs }
}
