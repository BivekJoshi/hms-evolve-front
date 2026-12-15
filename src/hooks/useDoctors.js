import { useQuery, useQueryClient } from '@tanstack/react-query'
import { addTimeOff, getDoctor, listDoctors, listSlots, removeTimeOff, updateDoctor } from '../api/doctors.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

/** Changes rarely and is used on several pages, so one request serves them all for a while. */
export const useDoctors = ({ enabled = true } = {}) =>
  useQuery({ queryKey: QUERY_KEYS.doctors, queryFn: listDoctors, staleTime: 5 * 60 * 1000, enabled })

export const useDoctor = (id) => useQuery({ queryKey: QUERY_KEYS.doctor(id), queryFn: () => getDoctor(id) })

export const useSlots = ({ doctorId, day }) =>
  useQuery({
    queryKey: QUERY_KEYS.slots(doctorId, day),
    queryFn: () => listSlots({ doctorId, day }),
    enabled: Boolean(doctorId && day),
    // Other desks are booking too, so read afresh each time, and never show an
    // earlier list meanwhile: it would offer times that are gone.
    staleTime: 0,
    gcTime: 0,
  })

/** Every change answers with the whole doctor, so the page needs no second request. */
function useDoctorChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ doctor }) => {
      queryClient.setQueryData(QUERY_KEYS.doctor(doctor.id), doctor)
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.doctors, exact: true })
    },
  })
}

export const useUpdateDoctor = () => useDoctorChange(updateDoctor)
export const useAddTimeOff = () => useDoctorChange(addTimeOff)
export const useRemoveTimeOff = () => useDoctorChange(removeTimeOff)
