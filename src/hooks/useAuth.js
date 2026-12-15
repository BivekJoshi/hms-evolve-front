import { useContext } from 'react'
import { useMutation } from '@tanstack/react-query'
import { login, logout, signup } from '../api/auth.js'
import { AuthContext } from '../context/authContext.js'
import { pickSession } from '../helper/session.js'

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}

export function useLogin() {
  const { setSession } = useAuth()
  return useMutation({ mutationFn: login, onSuccess: (data) => setSession(pickSession(data)) })
}

export function useSignup() {
  const { setSession } = useAuth()
  return useMutation({ mutationFn: signup, onSuccess: (data) => setSession(pickSession(data)) })
}

export function useLogout() {
  const { clearSession } = useAuth()
  return useMutation({ mutationFn: logout, onSettled: clearSession })
}
