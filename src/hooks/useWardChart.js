import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  cancelFluid,
  cancelMedicine,
  endPlan,
  getHandovers,
  getNurses,
  getWardBoard,
  getWardChart,
  giveWard,
  recordFluid,
  recordMedicine,
  setReadings,
  startPlan,
  stopMedicine,
  takeWard,
  writeNursingNote,
} from '../api/wardChart.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

/** Kept current while it is on screen: it hangs on the wall of a ward. */
export const usePatientBoard = ({ enabled = true } = {}) => useQuery({ queryKey: QUERY_KEYS.wardBoard, queryFn: getWardBoard, staleTime: 0, refetchInterval: 60 * 1000, enabled })

export const useNurses = () => useQuery({ queryKey: QUERY_KEYS.nurses, queryFn: getNurses })
export const useHandovers = (wardId) => useQuery({ queryKey: QUERY_KEYS.handovers(wardId), queryFn: () => getHandovers(wardId), staleTime: 0 })

/** Both answer with the whole board. */
function useBoardChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ wards }) => queryClient.setQueryData(QUERY_KEYS.wardBoard, wards),
    onError: (error) => {
      // Something became late, or a colleague was faster: show what is true now.
      if (error.status === 409 || error.code === 'SAY_WHY') queryClient.invalidateQueries({ queryKey: QUERY_KEYS.wardBoard })
    },
  })
}
export const useGiveWard = () => useBoardChange(giveWard)
export const useTakeWard = () => useBoardChange(takeWard)

/** Read afresh each time, and not kept: two nurses write on one chart. */
export const useWardChart = (id) => useQuery({ queryKey: QUERY_KEYS.wardChart(id), queryFn: () => getWardChart(id), staleTime: 0, gcTime: 0, refetchInterval: 60 * 1000 })

function useChartChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ chart }) => {
      queryClient.setQueryData(QUERY_KEYS.wardChart(chart.admissionId), chart)
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.wardBoard })
    },
    onError: (error, { id }) => {
      if (error.status === 409 || error.status === 404) queryClient.invalidateQueries({ queryKey: QUERY_KEYS.wardChart(id) })
    },
  })
}

export const useRecordMedicine = () => useChartChange(recordMedicine)
export const useCancelMedicine = () => useChartChange(cancelMedicine)
export const useStopMedicine = () => useChartChange(stopMedicine)
export const useRecordFluid = () => useChartChange(recordFluid)
export const useCancelFluid = () => useChartChange(cancelFluid)
export const useWriteNursingNote = () => useChartChange(writeNursingNote)
export const useStartPlan = () => useChartChange(startPlan)
export const useEndPlan = () => useChartChange(endPlan)
export const useSetReadings = () => useChartChange(setReadings)
