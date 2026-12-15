import { useRef } from 'react'
import { useMutation } from '@tanstack/react-query'

/**
 * useMutation for buttons people double-click. A button disables itself once the
 * request is under way, but a fast second click gets in first and would register
 * a patient twice. While a request is running, the same one again is ignored;
 * a different one (another row's button) goes through.
 */
export function useMutationOnce(options) {
  const mutation = useMutation(options)
  const running = useRef(new Set())

  const mutate = (variables, callbacks) => {
    const request = JSON.stringify(variables) ?? ''
    if (running.current.has(request)) return
    running.current.add(request)
    mutation
      .mutateAsync(variables, callbacks)
      .catch(() => {}) // already on `mutation.error`, where the page shows it
      .finally(() => running.current.delete(request))
  }

  return { ...mutation, mutate }
}
