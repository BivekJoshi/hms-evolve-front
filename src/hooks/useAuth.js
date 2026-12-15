import { useContext } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { changePassword, forgotPassword, login, logout, resetPassword, signup, updateProfile } from '../api/auth.js'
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

export const useLogin = () =>
  useMutationOnce({ mutationFn: login, onSuccess: (data) => replaceSession(pickSession(data)) })

export const useSignup = () =>
  useMutationOnce({ mutationFn: signup, onSuccess: (data) => replaceSession(pickSession(data)) })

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

export const useChangePassword = () => useMutationOnce({ mutationFn: changePassword })

export const useForgotPassword = () => useMutationOnce({ mutationFn: forgotPassword })

/** A reset ends every sign-in the account had, this browser's included. */
export const useResetPassword = () =>
  useMutationOnce({ mutationFn: resetPassword, onSuccess: () => replaceSession(signedOutSession({ choseToLeave: true })) })
