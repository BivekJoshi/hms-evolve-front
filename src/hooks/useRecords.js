import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  addOrder,
  addRecordAllergy,
  cancelOrder,
  changeRecord,
  getRecord,
  getRecordFilters,
  getSection,
  listColleagues,
  listRecords,
  listReferrals,
  removePhoto,
  removeRecordAllergy,
  savePhoto,
} from '../api/records.js'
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

/** A section of the record, read when it is opened (api/records.js getSection). */
export const useSection = (patientId, part, params) =>
  useQuery({ queryKey: QUERY_KEYS.recordSection(patientId, part, params), queryFn: () => getSection({ patientId, part, params }), staleTime: 0, gcTime: 0 })

export const useReferrals = (params) =>
  useQuery({ queryKey: QUERY_KEYS.referrals(params), queryFn: () => listReferrals(params), placeholderData: keepPreviousData })

export const useColleagues = (enabled) => useQuery({ queryKey: QUERY_KEYS.colleagues, queryFn: listColleagues, enabled })

/** What a change here can alter elsewhere: a death cancels bookings, a referral moves between lists. */
const TOUCHED = [['records', 'list'], ['referrals'], ['patients'], ['appointments'], ['admissions'], ['visit'], ['ward-board'], ['maternity']]

/** The answer is the record as it now is, or none if the change closed it to this person, such as a referral they declined. */
function useChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ record }) => {
      if (record) queryClient.setQueryData(QUERY_KEYS.record(record.patient.id), record)
      for (const queryKey of TOUCHED) queryClient.invalidateQueries({ queryKey })
    },
  })
}

export const useAddRecordAllergy = () => useChange(addRecordAllergy)
export const useRemoveRecordAllergy = () => useChange(removeRecordAllergy)
export const useSavePhoto = () => useChange(savePhoto)
export const useRemovePhoto = () => useChange(removePhoto)

/** `ask({ title, fields, change, … })` shows a short form; `change(values)` says what is sent: `{ part, values, method }`. */
function useForms(patientId, mutation) {
  const { open, ...dialogs } = useFormDialog({ change: mutation })
  const ask = ({ change, ...form }) => open('change', { fields: [], ...form, toPayload: (values) => ({ patientId, ...change(values) }) })
  return { ask, dialogs }
}

/** The short forms of a patient's record. */
export const useRecordForms = (patientId) => useForms(patientId, useChange(changeRecord))

/** Where else the contents of a section are shown: a visit, a ward, the pharmacy, the lab. */
const SHOWN_IN = [['visit'], ['ward-chart'], ['ward-board'], ['admissions'], ['prescriptions'], ['lab-orders'], ['imaging-orders'], ['billing-options'], ['maternity'], ['certificates'], ['records', 'list'], ['meals']]

/** A change inside one section. The answer is that section; the record is read again, as readings due and the like follow. */
function useSectionChange(patientId, section, mutationFn) {
  const queryClient = useQueryClient()
  const key = QUERY_KEYS.recordSection(patientId, section)
  return useMutationOnce({
    mutationFn,
    onSuccess: (answer) => {
      queryClient.setQueryData(key, answer.section)
      for (const queryKey of [QUERY_KEYS.record(patientId), ...SHOWN_IN]) queryClient.invalidateQueries({ queryKey })
    },
    onError: (error) => {
      // A colleague was faster: show what is true now.
      if (error.status === 409 || error.status === 404) queryClient.invalidateQueries({ queryKey: key })
    },
  })
}

/** The short forms of one section, such as "readings". */
export const useSectionForms = (patientId, section) => useForms(patientId, useSectionChange(patientId, section, changeRecord))
/** The change alone, for a dialog that is more than a short form. */
export const useChangeSection = (patientId, section) => useSectionChange(patientId, section, changeRecord)

const ORDERS = Object.fromEntries(['lab-orders', 'imaging-orders'].map((part) => [part, { add: addOrder(part), cancel: cancelOrder(part) }]))

/** Ordering and cancelling, for LabPanel ("lab-orders") and ImagingPanel ("imaging-orders"). */
export function useOrderChanges(patientId, section) {
  const order = useSectionChange(patientId, section, ORDERS[section].add)
  const cancel = useSectionChange(patientId, section, ORDERS[section].cancel)
  return { order, cancel }
}

/** For changes made through another part of the app, such as the ward's schedule: read the record again. */
export function useRefreshRecord(patientId) {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.record(patientId) })
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.recordSection(patientId) })
  }
}
