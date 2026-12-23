import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { addCall, changeTask, countUnread, listAudit, listCalls, listNotices, listPatientTasks, listReminders, listTaskPeople, listTasks, readNotices } from '../api/team.js'
import { DONE_FIELDS, NOT_DONE_FIELDS, passFields, taskFields, toReceiver } from '../constants/team.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { newRequestKey } from '../helper/billMath.js'
import { useAuth } from './useAuth.js'
import { useFormDialog } from './useFormDialog.js'
import { useMutationOnce } from './useMutationOnce.js'

/** The number on the bell, asked for once a minute while the tab is in view. */
export const useUnread = (enabled) => useQuery({ queryKey: QUERY_KEYS.unread, queryFn: countUnread, enabled, refetchInterval: 60 * 1000, refetchOnWindowFocus: true })

export const useNotices = (enabled) => useQuery({ queryKey: QUERY_KEYS.notices, queryFn: () => listNotices({ pageSize: 20 }), enabled, staleTime: 0 })

export function useReadNotices() {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn: readNotices,
    onSuccess: (counts) => {
      queryClient.setQueryData(QUERY_KEYS.unread, (current) => ({ ...current, ...counts }))
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.notices })
    },
  })
}

export const useTasks = (params) => useQuery({ queryKey: QUERY_KEYS.tasks(params), queryFn: () => listTasks(params), placeholderData: keepPreviousData, staleTime: 0 })

export const usePatientTasks = (patientId) => useQuery({ queryKey: QUERY_KEYS.patientTasks(patientId), queryFn: () => listPatientTasks(patientId), staleTime: 0 })

/**
 * The short forms around a task: giving one (about `patient`, when there is one),
 * passing it on, closing it, and handing everything over at the end of a shift.
 */
export function useTaskForms(patient) {
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const { data: people } = useQuery({ queryKey: QUERY_KEYS.taskPeople, queryFn: listTaskPeople })
  const change = useMutationOnce({ mutationFn: changeTask, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }) })
  const { open, ...dialogs } = useFormDialog({ change })

  const give = () => {
    const requestKey = newRequestKey()
    open('change', {
      title: patient ? `New task about ${patient.name}` : 'New task',
      fields: taskFields(people ?? [], user.id),
      toPayload: ({ to, ...values }) => ({ ...values, ...toReceiver(to), patientId: patient?.id, requestKey }),
      submitLabel: 'Give task',
    })
  }
  const pass = (task) =>
    open('change', { title: 'Pass this task on', text: task.title, fields: passFields(people ?? [], user.id), toPayload: ({ to }) => ({ part: `${task.id}/pass`, ...toReceiver(to) }), submitLabel: 'Pass on' })
  const handOver = () =>
    open('change', {
      title: 'Hand over your tasks',
      text: 'Everything you still have to do goes to a colleague, or to whoever of a role takes it.',
      fields: passFields(people ?? [], user.id),
      toPayload: ({ to }) => ({ part: 'hand-over', ...toReceiver(to) }),
      submitLabel: 'Hand over',
    })
  const close = (task, status) =>
    open('change', {
      title: status === 'DONE' ? 'Task done' : 'Close without doing it',
      text: task.title,
      fields: status === 'DONE' ? DONE_FIELDS : NOT_DONE_FIELDS,
      toPayload: (values) => ({ part: `${task.id}/close`, status, ...values }),
      submitLabel: status === 'DONE' ? 'Mark as done' : 'Close task',
    })
  const take = (task) => change.mutate({ part: `${task.id}/take` }, { onSuccess: (answer) => dialogs.setNotice(answer.message) })

  return { give, pass, handOver, close, take, change, isReady: Boolean(people), dialogs }
}

export const useReminders = (params) => useQuery({ queryKey: QUERY_KEYS.reminders(params), queryFn: () => listReminders(params), placeholderData: keepPreviousData, staleTime: 0 })
export const useCalls = (params) => useQuery({ queryKey: QUERY_KEYS.calls(params), queryFn: () => listCalls(params), placeholderData: keepPreviousData, staleTime: 0 })

export function useAddCall() {
  const queryClient = useQueryClient()
  return useMutationOnce({ mutationFn: addCall, onSettled: () => queryClient.invalidateQueries({ queryKey: ['reminders'] }) })
}

export const useAudit = (params) => useQuery({ queryKey: QUERY_KEYS.audit(params), queryFn: () => listAudit(params), placeholderData: keepPreviousData, staleTime: 0 })
