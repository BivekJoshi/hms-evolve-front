import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { addEquipmentEvent, getEquipment, listEquipment, reportBroken, saveEquipment } from '../api/equipment.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

export const useEquipmentList = (params, { enabled = true } = {}) =>
  useQuery({ queryKey: QUERY_KEYS.equipmentList(params), queryFn: () => listEquipment(params), placeholderData: keepPreviousData, enabled })

export const useEquipment = (id) => useQuery({ queryKey: QUERY_KEYS.equipment(id), queryFn: () => getEquipment(id) })

function useEquipmentChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ equipment }) => {
      queryClient.setQueryData(QUERY_KEYS.equipment(equipment.id), equipment)
      queryClient.invalidateQueries({ queryKey: ['equipment', 'list'] })
    },
    onError: (error, { id }) => {
      if (id && error.status === 409) queryClient.invalidateQueries({ queryKey: QUERY_KEYS.equipment(id) })
    },
  })
}

export const useSaveEquipment = () => useEquipmentChange(saveEquipment)
export const useReportBroken = () => useEquipmentChange(reportBroken)
export const useAddEquipmentEvent = () => useEquipmentChange(addEquipmentEvent)
