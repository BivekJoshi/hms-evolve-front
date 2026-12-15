import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { createDepartment, listDepartments, updateDepartment } from '../api/departments.js'
import { createStaff, listStaff, updateStaff } from '../api/staff.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

/** Staff accounts and departments: what the hospital admin sets up. */

export const useStaff = (params) =>
  useQuery({ queryKey: QUERY_KEYS.staff(params), queryFn: () => listStaff(params), placeholderData: keepPreviousData })

export const useDepartments = () => useQuery({ queryKey: QUERY_KEYS.departments, queryFn: listDepartments })

/** Names, roles and departments also show on the doctor list, so that is marked out of date too. */
function useSetupChange(mutationFn, key) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [key] })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.doctors })
    },
  })
}

export const useCreateStaff = () => useSetupChange(createStaff, 'staff')
export const useUpdateStaff = () => useSetupChange(updateStaff, 'staff')
export const useCreateDepartment = () => useSetupChange(createDepartment, 'departments')
export const useUpdateDepartment = () => useSetupChange(updateDepartment, 'departments')
