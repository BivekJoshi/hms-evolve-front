import { useContext } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  arriveAtAddress,
  changePassword,
  confirmTwoStep,
  forgotPassword,
  getSecurity,
  leaveForAddress,
  login,
  loginWithCode,
  logout,
  renewCodes,
  resetPassword,
  signOutDevice,
  signOutOthers,
  signup,
  startTwoStep,
  turnOffTwoStep,
  updateProfile,
} from '../api/auth.js'
import { replaceSession } from '../config/queryClient.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { AuthContext } from '../context/authContext.js'
import { pickSession, signedOutSession } from '../helper/session.js'
import { useMutationOnce } from './useMutationOnce.js'

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}

/** With two-step sign-in the answer is only a ticket for the next step, useLoginCode. */
export const useLogin = () =>
  useMutationOnce({ mutationFn: login, onSuccess: (data) => (data.ticket ? undefined : replaceSession(pickSession(data))) })

export const useLoginCode = () =>
  useMutationOnce({ mutationFn: loginWithCode, onSuccess: (data) => replaceSession(pickSession(data)) })

export const useSignup = () =>
  useMutationOnce({ mutationFn: signup, onSuccess: (data) => replaceSession(pickSession(data)) })

/** Going on at the hospital's own address, as the same person (components/common/MoveToAddress.jsx, pages/EnterPage.jsx). */
export const useLeaveForAddress = () => useMutationOnce({ mutationFn: leaveForAddress })
export const useArriveAtAddress = () =>
  useMutationOnce({ mutationFn: arriveAtAddress, onSuccess: (data) => replaceSession(pickSession(data)) })

/**
 * Only a sign-out the server confirmed counts: otherwise the cookie is still
 * there, and the next person at this computer would be signed in as this one.
 */
export const useLogout = () =>
  useMutationOnce({ mutationFn: logout, onSuccess: () => replaceSession(signedOutSession({ choseToLeave: true })) })

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn: updateProfile,
    onSuccess: (data) => queryClient.setQueryData(QUERY_KEYS.auth, pickSession(data)),
  })
}

/** Where you are signed in, and whether a second step is on. */
export const useSecurity = () => useQuery({ queryKey: QUERY_KEYS.security, queryFn: getSecurity })

/** Anything that changes how your account is protected. */
function useSecurityChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({ mutationFn, onSettled: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.security }) })
}

export const useChangePassword = () => useSecurityChange(changePassword)
export const useSignOutDevice = () => useSecurityChange(signOutDevice)
export const useSignOutOthers = () => useSecurityChange(signOutOthers)
export const useStartTwoStep = () => useMutationOnce({ mutationFn: startTwoStep })
export const useConfirmTwoStep = () => useSecurityChange(confirmTwoStep)
export const useRenewCodes = () => useSecurityChange(renewCodes)
export const useTurnOffTwoStep = () => useSecurityChange(turnOffTwoStep)

export const useForgotPassword = () => useMutationOnce({ mutationFn: forgotPassword })

/** A reset ends every sign-in the account had, this browser's included. */
export const useResetPassword = () =>
  useMutationOnce({ mutationFn: resetPassword, onSuccess: () => replaceSession(signedOutSession({ choseToLeave: true })) })
