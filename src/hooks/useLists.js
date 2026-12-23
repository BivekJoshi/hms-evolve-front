import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import * as lists from '../api/lists.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { saveTextFile } from '../helper/csv.js'
import { hospitalDay } from '../utils/hospitalTime.js'
import { useMutationOnce } from './useMutationOnce.js'

/** Lists brought in from a file, and taken out as one. */

export const useLists = () => useQuery({ queryKey: QUERY_KEYS.lists, queryFn: lists.getLists, staleTime: 0 })
export const useImports = (params) => useQuery({ queryKey: QUERY_KEYS.listImports(params), queryFn: () => lists.listImports(params), placeholderData: keepPreviousData, staleTime: 0 })

export const useListFile = () => useMutationOnce({ mutationFn: lists.getListFile, onSuccess: (text, { key }) => saveTextFile(`${key}-${hospitalDay()}.csv`, text) })
export const useEmptyFile = () => useMutationOnce({ mutationFn: lists.getEmptyFile, onSuccess: (text, { key }) => saveTextFile(`${key}-empty.csv`, text) })

export const useCheckList = () => useMutationOnce({ mutationFn: lists.checkList })
export function useBringIn() {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn: lists.bringInList,
    // Patients, stock, the books: a list shows in too many places to name them.
    onSuccess: () => queryClient.invalidateQueries(),
  })
}
