import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { createDepartment, listDepartments, updateDepartment } from '../api/departments.js'
import { createStaff, dropStaffTwoStep, getStaffAccess, listStaff, signStaffOut, updateStaff } from '../api/staff.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

/** Staff accounts and departments: what the hospital admin sets up. */

export const useStaff = (params, options) =>
  useQuery({ queryKey: QUERY_KEYS.staff(params), queryFn: () => listStaff(params), placeholderData: keepPreviousData, ...options })

/** How someone signs in, for their admin. */
export const useStaffAccess = (id) => useQuery({ queryKey: QUERY_KEYS.staffAccess(id), queryFn: () => getStaffAccess(id) })

export const useDepartments = ({ enabled = true } = {}) => useQuery({ queryKey: QUERY_KEYS.departments, queryFn: listDepartments, enabled })

/** Names, roles and departments also show on the doctor list and on each person's page, so those are marked out of date too. */
function useSetupChange(mutationFn, key) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [key] })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.doctors })
      queryClient.invalidateQueries({ queryKey: ['hr', 'person'] })
    },
  })
}

export const useCreateStaff = () => useSetupChange(createStaff, 'staff')
export const useUpdateStaff = () => useSetupChange(updateStaff, 'staff')
export const useSignStaffOut = () => useSetupChange(signStaffOut, 'staff')
export const useDropStaffTwoStep = () => useSetupChange(dropStaffTwoStep, 'staff')
export const useCreateDepartment = () => useSetupChange(createDepartment, 'departments')
export const useUpdateDepartment = () => useSetupChange(updateDepartment, 'departments')
