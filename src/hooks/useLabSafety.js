import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  answerCritical,
  createControl,
  createOutsideLab,
  getControl,
  listControls,
  listCritical,
  listOutsideLabs,
  listSendOuts,
  runControl,
  switchControl,
  updateOutsideLab,
} from '../api/labSafety.js'
import { DOCTOR_ANSWER_FIELDS, PHONE_FIELDS } from '../constants/labSafety.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useAuth } from './useAuth.js'
import { useFormDialog } from './useFormDialog.js'
import { useMutationOnce } from './useMutationOnce.js'

export const useCritical = (params, { enabled = true } = {}) =>
  useQuery({ queryKey: QUERY_KEYS.critical(params), queryFn: () => listCritical(params), placeholderData: keepPreviousData, staleTime: 0, refetchInterval: 60 * 1000, enabled })

/**
 * Answering a critical result: `openAnswer(row)`. A doctor says what they do; the
 * lab writes down whom it phoned. `dialogs` are the props of FormDialogs.
 */
export function useAnswerCritical() {
  const queryClient = useQueryClient()
  const { can } = useAuth()
  const refresh = () => {
    for (const queryKey of [['critical'], QUERY_KEYS.unread, ['lab-orders'], ['visit'], ['admissions', 'one']]) queryClient.invalidateQueries({ queryKey })
  }
  const answer = useMutationOnce({ mutationFn: answerCritical, onSuccess: refresh, onError: (error) => error.status === 409 && refresh() })
  const { open, ...dialogs } = useFormDialog({ answer })
  const isDoctor = can('consultation:write')

  const openAnswer = ({ id, patient, summary }) =>
    open('answer', {
      title: isDoctor ? `${patient.name}: ${summary}` : `Phone call about ${patient.name}`,
      text: isDoctor ? undefined : `Read it out, and have it repeated back to you: ${summary}`,
      fields: isDoctor ? DOCTOR_ANSWER_FIELDS : PHONE_FIELDS,
      toPayload: (values) => ({ id, ...values }),
      submitLabel: isDoctor ? 'Confirm' : 'Save call',
    })
  return { openAnswer, dialogs, isDoctor }
}

export const useControls = () => useQuery({ queryKey: QUERY_KEYS.controls, queryFn: listControls, staleTime: 0 })

export const useControl = (id) => useQuery({ queryKey: QUERY_KEYS.control(id), queryFn: () => getControl(id), staleTime: 0 })

function useControlChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ control }) => {
      queryClient.setQueryData(QUERY_KEYS.control(control.id), control)
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.controls })
    },
  })
}

export const useCreateControl = () => useControlChange(createControl)
export const useSwitchControl = () => useControlChange(switchControl)
export const useRunControl = () => useControlChange(runControl)

export const useOutsideLabs = () => useQuery({ queryKey: QUERY_KEYS.outsideLabs, queryFn: listOutsideLabs })

function useOutsideLabChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({ mutationFn, onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.outsideLabs }) })
}

export const useCreateOutsideLab = () => useOutsideLabChange(createOutsideLab)
export const useUpdateOutsideLab = () => useOutsideLabChange(updateOutsideLab)

export const useSendOuts = (params) => useQuery({ queryKey: QUERY_KEYS.sendOuts(params), queryFn: () => listSendOuts(params), placeholderData: keepPreviousData, staleTime: 0 })
