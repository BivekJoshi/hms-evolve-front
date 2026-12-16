import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { addPair, checkMedicines, deleteTemplate, getSafety, listTemplates, markHighAlert, markTimeCritical, saveTemplate, updatePair } from '../api/prescribing.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useDebouncedValue } from './useDebouncedValue.js'
import { useMutationOnce } from './useMutationOnce.js'

const PAUSE = 600 // ms without typing before medicines are looked at

/**
 * The warnings about a prescription as it is being written. `at` says what it is for
 * ({ visitId } or { stayId, kind }). A new allergy counts at once. The server looks
 * again when it is saved; if it then asks for a reason, `recheck` shows what for.
 */
export function useMedicineWarnings(at, medicines, allergies) {
  const names = JSON.stringify(medicines.filter((medicine) => medicine.name).map(({ name, medicineId }) => ({ name, medicineId })))
  const settled = useDebouncedValue(names, PAUSE)
  const isEmpty = settled === '[]'
  const { data, refetch } = useQuery({
    queryKey: QUERY_KEYS.medicineWarnings(at, settled, allergies.map((allergy) => allergy.id).join()),
    queryFn: () => checkMedicines(at, JSON.parse(settled)),
    enabled: !isEmpty,
    placeholderData: keepPreviousData,
    staleTime: 0,
    gcTime: 0,
    retry: 1,
  })
  return { warnings: isEmpty || names === '[]' ? [] : (data ?? []), recheck: refetch }
}

export const useTemplates = (enabled) => useQuery({ queryKey: QUERY_KEYS.templates, queryFn: listTemplates, enabled })

function useTemplateChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({ mutationFn, onSuccess: ({ templates }) => queryClient.setQueryData(QUERY_KEYS.templates, templates) })
}

export const useSaveTemplate = () => useTemplateChange(saveTemplate)
export const useDeleteTemplate = () => useTemplateChange(deleteTemplate)

export const useSafety = () => useQuery({ queryKey: QUERY_KEYS.medicineSafety, queryFn: getSafety, staleTime: 0 })

function useSafetyChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: (data) => {
      queryClient.setQueryData(QUERY_KEYS.medicineSafety, data)
      queryClient.invalidateQueries({ queryKey: ['medicines'] })
    },
  })
}

export const useMarkHighAlert = () => useSafetyChange(markHighAlert)
export const useMarkTimeCritical = () => useSafetyChange(markTimeCritical)
export const useAddPair = () => useSafetyChange(addPair)
export const useUpdatePair = () => useSafetyChange(updatePair)
