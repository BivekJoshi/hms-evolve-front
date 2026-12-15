import { useContext } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { changePassword, forgotPassword, login, logout, resetPassword, signup, updateProfile } from '../api/auth.js'
import { replaceSession } from '../config/queryClient.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { AuthContext } from '../context/authContext.js'
import { pickSession, signedOutSession } from '../helper/session.js'

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}

export const useLogin = () =>
  useMutation({ mutationFn: login, onSuccess: (data) => replaceSession(pickSession(data)) })

export const useSignup = () =>
  useMutation({ mutationFn: signup, onSuccess: (data) => replaceSession(pickSession(data)) })

/**
 * Only a sign-out the server confirmed counts: otherwise the cookie is still
 * there, and the next person at this computer would be signed in as this one.
 */
export const useLogout = () =>
  useMutation({ mutationFn: logout, onSuccess: () => replaceSession(signedOutSession({ choseToLeave: true })) })

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateProfile,
    onSuccess: (data) => queryClient.setQueryData(QUERY_KEYS.auth, pickSession(data)),
  })
}

export const useChangePassword = () => useMutation({ mutationFn: changePassword })

export const useForgotPassword = () => useMutation({ mutationFn: forgotPassword })

/** A reset ends every sign-in the account had, this browser's included. */
export const useResetPassword = () =>
  useMutation({ mutationFn: resetPassword, onSuccess: () => replaceSession(signedOutSession({ choseToLeave: true })) })
