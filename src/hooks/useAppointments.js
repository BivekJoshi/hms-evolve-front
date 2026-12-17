import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { actOnAppointment, addWalkIn, bookAppointment, findByTicket, getAppointment, listAppointments } from '../api/appointments.js'
import { callNext } from '../api/queue.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { hospitalDay } from '../utils/hospitalTime.js'
import { useMutationOnce } from './useMutationOnce.js'

/** `live` keeps today's list current while it is on screen: patients arrive at other desks. */
export const useAppointments = (params, { live = false } = {}) =>
  useQuery({
    queryKey: QUERY_KEYS.appointments(params),
    queryFn: () => listAppointments(params),
    placeholderData: keepPreviousData,
    refetchInterval: live ? 60 * 1000 : false, // pauses while the tab is hidden
  })

/** Everyone checked in and waiting today, in token order, with the day's counts. */
export const useWaitingPatients = () => useAppointments({ day: hospitalDay(), page: 1, status: 'CHECKED_IN' }, { live: true })

export const useAppointment = (id) => useQuery({ queryKey: QUERY_KEYS.appointment(id), queryFn: () => getAppointment(id), enabled: Boolean(id) })

/** Where else a booking shows: what is paid, referrals to book, patients to phone, and when they were last here. */
const TOUCHED = [['appointments', 'list'], ['bills', 'list'], ['deposits'], ['referrals'], ['reminders'], ['records', 'list']]

/**
 * Every booking action answers with the whole appointment. Keep it for the ticket
 * page, which then opens without a request, and mark the lists out of date. A
 * refusal means what we showed was old, so that is read again, free times and
 * fees included. (After a success they aren't: they are read afresh whenever shown.)
 */
function useAppointmentChange(mutationFn) {
  const queryClient = useQueryClient()
  const refreshLists = () => {
    for (const queryKey of TOUCHED) queryClient.invalidateQueries({ queryKey })
  }
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ appointment }) => {
      queryClient.setQueryData(QUERY_KEYS.appointment(appointment.id), appointment)
      refreshLists()
    },
    onError: (error, variables) => {
      if (error.status !== 409) return
      refreshLists()
      queryClient.invalidateQueries({ queryKey: ['slots'] })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.doctors })
      queryClient.invalidateQueries({ queryKey: ['billing-options'] })
      if (variables.id) queryClient.invalidateQueries({ queryKey: QUERY_KEYS.appointment(variables.id) })
    },
  })
}

export const useBookAppointment = () => useAppointmentChange(bookAppointment)
export const useAddWalkIn = () => useAppointmentChange(addWalkIn)
export const useAppointmentAction = () => useAppointmentChange(actOnAppointment)
export const useCallNext = () => useAppointmentChange(callNext)

/** Looking a ticket up changes nothing; it only fills the ticket page. */
export function useFindTicket() {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn: findByTicket,
    onSuccess: ({ appointment }) => queryClient.setQueryData(QUERY_KEYS.appointment(appointment.id), appointment),
  })
}
