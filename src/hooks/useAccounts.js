import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import * as books from '../api/accounts.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { saveTextFile } from '../helper/csv.js'
import { useMutationOnce } from './useMutationOnce.js'

/** The hospital's books. Bills and payments change them from everywhere, so what is on screen is always read again. */

const fresh = { staleTime: 0 }

/** Any change here can move every figure. A refusal may mean they are out of date, too. */
function useBooksChange(mutationFn) {
  const queryClient = useQueryClient()
  const reread = () => queryClient.invalidateQueries({ queryKey: ['accounts'] })
  return useMutationOnce({
    mutationFn,
    onSuccess: reread,
    onError: (error) => {
      if (error.status === 409 || error.status === 404) reread()
    },
  })
}

export const useBooksOverview = () => useQuery({ queryKey: QUERY_KEYS.books('overview'), queryFn: books.getBooksOverview, ...fresh })

export const useAccounts = () => useQuery({ queryKey: QUERY_KEYS.books('chart'), queryFn: books.listAccounts, ...fresh })
export const useCreateAccount = () => useBooksChange(books.createAccount)
export const useUpdateAccount = () => useBooksChange(books.updateAccount)
export const useLedger = (id, params) => useQuery({ queryKey: QUERY_KEYS.books('ledger', String(id), params), queryFn: () => books.getLedger(id, params), placeholderData: keepPreviousData, ...fresh })

export const useJournal = (params) => useQuery({ queryKey: QUERY_KEYS.books('journal', params), queryFn: () => books.getJournal(params), placeholderData: keepPreviousData, ...fresh })
/** Save the journal of a period as a file. */
export const useJournalFile = () =>
  useMutationOnce({ mutationFn: books.getJournalFile, onSuccess: (text, { from, to }) => saveTextFile(`journal-${from}-to-${to}.csv`, text) })
/** Save the bills and refunds of a period as a file. */
export const useBillsFile = () =>
  useMutationOnce({ mutationFn: books.getBillsFile, onSuccess: (text, { from, to }) => saveTextFile(`bills-${from}-to-${to}.csv`, text) })
/** While another period loads, the last one stays; not while another statement does, which has other parts. */
export const useStatement = (name, params) =>
  useQuery({
    queryKey: QUERY_KEYS.books('statement', name, params),
    queryFn: () => books.getStatement(name, params),
    placeholderData: (previous, query) => (query?.queryKey[2] === name ? previous : undefined),
    ...fresh,
  })

export const useEntry = (id) => useQuery({ queryKey: QUERY_KEYS.books('entry', String(id)), queryFn: () => books.getEntry(id) })
export const useAddEntry = () => useBooksChange(books.addEntry)
export const useCancelEntry = () => useBooksChange(books.cancelEntry)

export const useCashCounts = (params) => useQuery({ queryKey: QUERY_KEYS.books('cash-counts', params), queryFn: () => books.listCashCounts(params), placeholderData: keepPreviousData, ...fresh })
export const useAddCashCount = () => useBooksChange(books.addCashCount)

export const useClosings = () => useQuery({ queryKey: QUERY_KEYS.books('closings'), queryFn: books.getClosings, ...fresh })
export const useCloseBooks = () => useBooksChange(books.closeBooks)
export const useReopenBooks = () => useBooksChange(books.reopenBooks)
