import { useEffect, useEffectEvent } from 'react'
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import * as hr from '../api/hr.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { saveTextFile } from '../helper/csv.js'
import { useMutationOnce } from './useMutationOnce.js'

/** The people who work here: their jobs, leave, roster, attendance and pay. */

/** `after(queryClient, response, variables)` keeps what the answer holds. A refusal may mean the page is out of date, so it is read again. */
function useHrChange(mutationFn, after) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: (response, variables) => after(queryClient, response, variables),
    onError: (error) => {
      if (error.status === 409 || error.status === 404) queryClient.invalidateQueries({ queryKey: ['hr'] })
    },
  })
}

const reread = (...queryKey) => (queryClient) => queryClient.invalidateQueries({ queryKey: ['hr', ...queryKey] })

// A person's own work

export const useMyWork = () => useQuery({ queryKey: QUERY_KEYS.myWork, queryFn: hr.getMyWork, staleTime: 0 })
/**
 * Whether this person is at work or on a break, and their time and report of the day.
 * Read again on coming back to the tab, as they may have pressed it on another device,
 * and every minute while `live`, where the time is shown.
 */
export const useMyClock = ({ enabled = true, live = false } = {}) =>
  useQuery({ queryKey: QUERY_KEYS.myClock, queryFn: hr.getMyClock, enabled, refetchOnWindowFocus: true, refetchInterval: live ? 60 * 1000 : false })
const keepWork = (queryClient, { work }) => {
  queryClient.setQueryData(QUERY_KEYS.myWork, work)
  queryClient.setQueryData(QUERY_KEYS.myClock, work.clock)
}
/** The clock and a report also show in the month of days, and on the admin's pages. */
const dayChanged = (queryClient) => {
  for (const queryKey of [['hr', 'work-days'], ['hr', 'work-reports'], ['hr', 'attendance']]) queryClient.invalidateQueries({ queryKey })
}
const keepDay = (queryClient, response) => {
  keepWork(queryClient, response)
  dayChanged(queryClient)
}

/** Runs `onRefused` whenever the server refuses a change, on any page, because this person is not at work or is on a break. */
export function useRefusedAway(onRefused) {
  const queryClient = useQueryClient()
  const tell = useEffectEvent(onRefused)
  useEffect(
    () =>
      queryClient.getMutationCache().subscribe(({ type, action }) => {
        if (type !== 'updated' || action.type !== 'error' || !['NOT_HERE', 'ON_BREAK'].includes(action.error?.code)) return
        // Read first, so that the right button is there when the menu opens.
        queryClient.refetchQueries({ queryKey: QUERY_KEYS.myClock, exact: true }).finally(() => tell())
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.myWork, exact: true })
      }),
    [queryClient],
  )
}
export const usePressClock = () => useHrChange(hr.pressClock, keepDay)
export const usePressBreak = () => useHrChange(hr.pressBreak, keepDay)
export const useSaveReport = () => useHrChange(hr.saveReport, keepDay)
/** A month of days at work, one's own without a `personId`. */
export const useWorkDays = ({ personId, month }) => useQuery({ queryKey: QUERY_KEYS.workDays({ personId, month }), queryFn: () => hr.getWorkDays({ personId, month }) })
export const useAskLeave = () => useHrChange(hr.askLeave, keepWork)
export const useCancelMyLeave = () => useHrChange(hr.cancelMyLeave, keepWork)
export const useAddNote = () => useHrChange(hr.addNote, keepWork)
export const useSaveNote = () => useHrChange(hr.saveNote, keepWork)
export const useDeleteNote = () => useHrChange(hr.deleteNote, keepWork)

// Jobs and salaries

export const usePerson = (id) => useQuery({ queryKey: QUERY_KEYS.person(id), queryFn: () => hr.getPerson(id) })
/** Licences to practise and papers of the staff that run out soon. */
export const useRunningOut = ({ enabled = true } = {}) => useQuery({ queryKey: QUERY_KEYS.runningOut, queryFn: hr.getRunningOut, enabled })
const keepPerson = (queryClient, { person }) => {
  queryClient.setQueryData(QUERY_KEYS.person(person.id), person)
  queryClient.invalidateQueries({ queryKey: QUERY_KEYS.runningOut })
}
export const useSaveJob = () => useHrChange(hr.saveJob, keepPerson)
export const useAddSalary = () => useHrChange(hr.addSalary, keepPerson)
export const useSetShareTerms = () => useHrChange(hr.setShareTerms, keepPerson)
export const useSaveAllowance = () => useHrChange(hr.saveAllowance, keepPerson)
export const useAddStaffPaper = () => useHrChange(hr.addStaffPaper, keepPerson)
export const useRemoveStaffPaper = () => useHrChange(hr.removeStaffPaper, keepPerson)

// Leave

export const useLeaveTypes = () => useQuery({ queryKey: QUERY_KEYS.leaveTypes, queryFn: hr.listLeaveTypes })
export const useCreateLeaveType = () => useHrChange(hr.createLeaveType, reread())
export const useUpdateLeaveType = () => useHrChange(hr.updateLeaveType, reread())
export const useLeave = (params) => useQuery({ queryKey: QUERY_KEYS.leave(params), queryFn: () => hr.listLeave(params), placeholderData: keepPreviousData })

/** Leave also changes the roster, and a doctor's free times. */
const leaveChanged = (queryClient) => {
  queryClient.invalidateQueries({ queryKey: ['hr'] })
  queryClient.invalidateQueries({ queryKey: QUERY_KEYS.doctors })
}
export const useWriteLeave = () => useHrChange(hr.writeLeave, leaveChanged)
export const useDecideLeave = () => useHrChange(hr.decideLeave, leaveChanged)
export const useCancelLeave = () => useHrChange(hr.cancelLeave, leaveChanged)

// Roster and attendance

export const useRoster = (day) => useQuery({ queryKey: QUERY_KEYS.roster(day), queryFn: () => hr.getRoster(day), placeholderData: keepPreviousData })
export const useAddShifts = () => useHrChange(hr.addShifts, reread('roster'))
export const useCopyWeek = () => useHrChange(hr.copyWeek, reread('roster'))
export const useRemoveShift = () => useHrChange(hr.removeShift, reread('roster'))

export const useAttendance = (day) => useQuery({ queryKey: QUERY_KEYS.attendance(day), queryFn: () => hr.getAttendance(day), placeholderData: keepPreviousData, refetchInterval: 60 * 1000 })
/** People come and go all day, so it is always read again. */
export const useAttendanceSheet = (params) => useQuery({ queryKey: QUERY_KEYS.attendanceSheet(params), queryFn: () => hr.getAttendanceSheet(params), placeholderData: keepPreviousData, staleTime: 0 })
export const useAddAttendance = () => useHrChange(hr.addAttendance, dayChanged)
export const useCorrectAttendance = () => useHrChange(hr.correctAttendance, dayChanged)
/** What people wrote about a day, for the admin. */
export const useWorkReports = (day) => useQuery({ queryKey: QUERY_KEYS.workReports(day), queryFn: () => hr.getReports(day), refetchInterval: 60 * 1000 })

// Payroll

export const usePayrolls = (params) => useQuery({ queryKey: QUERY_KEYS.payrolls(params), queryFn: () => hr.listPayrolls(params), placeholderData: keepPreviousData })
export const usePayroll = (id) => useQuery({ queryKey: QUERY_KEYS.payroll(id), queryFn: () => hr.getPayroll(id) })
const keepPayroll = (queryClient, { payroll }) => {
  queryClient.setQueryData(QUERY_KEYS.payroll(payroll.id), payroll)
  queryClient.invalidateQueries({ queryKey: ['hr', 'payrolls'] })
}
export const useStartPayroll = () => useHrChange(hr.startPayroll, keepPayroll)
export const useRefreshPayroll = () => useHrChange(hr.refreshPayroll, keepPayroll)
export const useSaveExtras = () => useHrChange(hr.saveExtras, keepPayroll)
export const useFinishPayroll = () => useHrChange(hr.finishPayroll, keepPayroll)
export const useCancelPayroll = () => useHrChange(hr.cancelPayroll, keepPayroll)
export const usePaySalaries = () => useHrChange(hr.paySalaries, keepPayroll)
export const useCancelSalaryPayment = () => useHrChange(hr.cancelSalaryPayment, keepPayroll)

// The doctors' share of the fees: every bill, refund and payroll moves it, so it is always read again

const freshShare = { staleTime: 0, placeholderData: keepPreviousData }
export const useShares = (params) => useQuery({ queryKey: QUERY_KEYS.shares('all', params), queryFn: () => hr.listShares(params), ...freshShare })
/** One doctor's statement. Another doctor's never stands in while it loads. */
export const useShareOf = (id, params) =>
  useQuery({
    queryKey: QUERY_KEYS.shares('of', String(id), params),
    queryFn: () => hr.getShareOf(id, params),
    staleTime: 0,
    placeholderData: (previous, query) => (query?.queryKey[3] === String(id) ? previous : undefined),
  })
export const useMyShare = (params) => useQuery({ queryKey: QUERY_KEYS.shares('mine', params), queryFn: () => hr.getMyShare(params), ...freshShare })
/** `name` is what the file is called; `staffId` leaves out everybody else. */
export const useSharesFile = () => useMutationOnce({ mutationFn: hr.getSharesFile, onSuccess: (text, { name }) => saveTextFile(`${name}.csv`, text) })
