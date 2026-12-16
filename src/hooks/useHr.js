import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import * as hr from '../api/hr.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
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
const keepWork = (queryClient, { work }) => queryClient.setQueryData(QUERY_KEYS.myWork, work)
export const usePressClock = () => useHrChange(hr.pressClock, keepWork)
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
export const useAddAttendance = () => useHrChange(hr.addAttendance, reread('attendance'))
export const useCorrectAttendance = () => useHrChange(hr.correctAttendance, reread('attendance'))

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
