import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getFigures, getFiguresFile, getFiguresPaper } from '../api/figures.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { saveTextFile } from '../helper/csv.js'
import { useMutationOnce } from './useMutationOnce.js'

/** The figures of one month. A record put right anywhere changes them, so they are always counted again. */
export const useFigures = (params) =>
  useQuery({ queryKey: QUERY_KEYS.figures(params), queryFn: () => getFigures(params), placeholderData: keepPreviousData, staleTime: 0 })

/** Read again for the paper, so that it goes into the audit log. */
export const useFiguresPaper = () => useMutationOnce({ mutationFn: getFiguresPaper })

/** Save the figures as a file, named after the first and last day of their month. */
export const useFiguresFile = () =>
  useMutationOnce({ mutationFn: ({ params }) => getFiguresFile(params), onSuccess: (text, { from, to }) => saveTextFile(`monthly-figures-${from}-to-${to}.csv`, text) })
