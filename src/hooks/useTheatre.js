import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  addCount,
  addImplant,
  addMember,
  addReading,
  addSample,
  cancelReading,
  cancelSurgery,
  changePlan,
  checkSurgery,
  createRoom,
  getPlanningOptions,
  getSurgery,
  listImplants,
  listRooms,
  listSurgeries,
  listTheatreStaff,
  planSurgery,
  removeImplant,
  removeMember,
  removeSample,
  returnToWard,
  sendSamples,
  updateRoom,
  writeSurgeryNote,
} from '../api/theatre.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

export const useRooms = () => useQuery({ queryKey: QUERY_KEYS.operatingRooms, queryFn: listRooms })

function useRoomChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({ mutationFn, onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.operatingRooms }) })
}

export const useCreateRoom = () => useRoomChange(createRoom)
export const useUpdateRoom = () => useRoomChange(updateRoom)

/** Rooms, doctors and prices; read when someone who may plan has the page open. */
export const usePlanningOptions = (enabled) => useQuery({ queryKey: QUERY_KEYS.planningOptions, queryFn: getPlanningOptions, enabled })

/** One day's operations or one stay's. Kept current: the theatre and the wards both watch it. */
export const useSurgeries = (params) => useQuery({ queryKey: QUERY_KEYS.surgeries(params), queryFn: () => listSurgeries(params), staleTime: 0, refetchInterval: 60 * 1000 })

/** Who may take part in an operation, or count with someone. */
export const useTheatreStaff = (enabled) => useQuery({ queryKey: QUERY_KEYS.theatreStaff, queryFn: listTheatreStaff, enabled })

export const useImplants = (params) => useQuery({ queryKey: QUERY_KEYS.implants(params), queryFn: () => listImplants(params), placeholderData: keepPreviousData })

export const useSurgery = (id) => useQuery({ queryKey: QUERY_KEYS.surgery(id), queryFn: () => getSurgery(id), staleTime: 0, gcTime: 0, refetchInterval: 30 * 1000 })

function useSurgeryChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ surgery }) => {
      queryClient.setQueryData(QUERY_KEYS.surgery(surgery.id), surgery)
      queryClient.invalidateQueries({ queryKey: ['theatre', 'list'] })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admission(surgery.admissionId), refetchType: 'none' }) // its account
    },
    onError: (error, { id }) => {
      if (id && (error.status === 409 || error.status === 404)) queryClient.invalidateQueries({ queryKey: QUERY_KEYS.surgery(id) })
    },
  })
}

export const usePlanSurgery = () => useSurgeryChange(planSurgery)
export const useChangePlan = () => useSurgeryChange(changePlan)
export const useCancelSurgery = () => useSurgeryChange(cancelSurgery)
export const useCheckSurgery = () => useSurgeryChange(checkSurgery)
export const useReturnToWard = () => useSurgeryChange(returnToWard)
export const useWriteSurgeryNote = () => useSurgeryChange(writeSurgeryNote)
export const useAddMember = () => useSurgeryChange(addMember)
export const useRemoveMember = () => useSurgeryChange(removeMember)
export const useAddCount = () => useSurgeryChange(addCount)
export const useAddImplant = () => useSurgeryChange(addImplant)
export const useRemoveImplant = () => useSurgeryChange(removeImplant)
export const useAddSample = () => useSurgeryChange(addSample)
export const useRemoveSample = () => useSurgeryChange(removeSample)
export const useSendSamples = () => useSurgeryChange(sendSamples)
export const useAddReading = () => useSurgeryChange(addReading)
export const useCancelReading = () => useSurgeryChange(cancelReading)
