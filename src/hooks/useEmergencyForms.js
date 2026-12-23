import { endFields, endPayload, TAKE_BACK_FIELDS, TRIAGE_FIELDS } from '../constants/emergency.js'
import { newRequestKey } from '../helper/billMath.js'
import { triageLabel } from '../helper/emergency.js'
import { useAuth } from './useAuth.js'
import { useEndEmergency, useTakeBackEnd, useTriage } from './useEmergency.js'
import { useFormDialog } from './useFormDialog.js'

/** The forms that the board and the page of one visit share. Render `dialogs` with FormDialogs. */
export function useEmergencyForms() {
  const { can } = useAuth()
  const dialogs = useFormDialog({ triage: useTriage(), end: useEndEmergency(), takeBack: useTakeBackEnd() })

  const lookAt = (visit) => {
    const { id } = visit
    const requestKey = newRequestKey()
    dialogs.open('triage', {
      title: `${triageLabel(visit)}: ${visit.patient.name}`,
      text: visit.priority ? 'What was written before stays to be seen.' : 'Leave out any reading you did not take.',
      fields: TRIAGE_FIELDS,
      toPayload: ({ priority, note, ...readings }) => ({ id, requestKey, priority: Number(priority), note, readings }),
      submitLabel: 'Save',
    })
  }
  /** `initialValues` when there is only one thing to say, such as that they left. */
  const end = (visit, props) => {
    const { id } = visit
    dialogs.open('end', { title: `How did it end for ${visit.patient.name}?`, fields: endFields(can('consultation:write')), toPayload: (values) => ({ id, ...endPayload(values) }), submitLabel: 'Save', ...props })
  }
  const takeBack = (visit) => {
    const { id } = visit
    dialogs.open('takeBack', { title: 'Was this a mistake?', text: 'The patient is back in the emergency department then.', fields: TAKE_BACK_FIELDS, toPayload: (values) => ({ id, ...values }), submitLabel: 'Take back' })
  }
  return { dialogs, lookAt, end, takeBack }
}
