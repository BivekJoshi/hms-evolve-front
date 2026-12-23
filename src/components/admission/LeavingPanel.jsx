import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Checkbox from '@mui/material/Checkbox'
import Typography from '@mui/material/Typography'
import FormDialogs from '../common/FormDialogs.jsx'
import Panel from '../common/Panel.jsx'
import { LEAVING_NOTE_FIELDS, LEAVING_STEPS } from '../../constants/admission.js'
import { useTickLeaving, useUntickLeaving } from '../../hooks/useAdmissions.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoment } from '../../utils/hospitalTime.js'

const countBack = ({ given, returned }) => (returned ? `${given} were given out, ${returned} came back` : `${given} were given out, none came back yet`)

/** What is done before a patient goes home, and who did it. Everyone who works with the stay ticks their own part. */
function LeavingPanel({ admission }) {
  const { can } = useAuth()
  const { id, status, leaving, openAtLeaving } = admission
  const tick = useTickLeaving()
  const untick = useUntickLeaving()
  const dialogs = useFormDialog({ tick })
  const canTick = can('vitals:record') || can('admission:manage') || can('pharmacy:dispense')
  const isBusy = tick.isPending || untick.isPending

  const change = ({ step, check }) => {
    if (check && !check.isOutdated) return untick.mutate({ id, checkId: check.id })
    // The medicines are counted; for the others a tick says enough.
    if (step !== 'MEDICINES_BACK') return tick.mutate({ id, step })
    return dialogs.open('tick', {
      title: 'Are the medicines accounted for?',
      text: `${countBack(leaving.medicines)}. What is left over goes back to the pharmacy before the final bill.`,
      fields: LEAVING_NOTE_FIELDS,
      toPayload: (values) => ({ id, step, ...values }),
      submitLabel: 'Yes, tick it',
    })
  }

  return (
    <Panel title="Before going home">
      {(tick.isError || untick.isError) && !dialogs.dialog && <Alert severity="error" sx={{ mb: 1.5 }}>{(tick.error ?? untick.error).message}</Alert>}
      {status === 'DISCHARGED' && openAtLeaving.length > 0 && (
        <Alert severity="warning" sx={{ mb: 1.5 }}>Not ticked when the patient left: {openAtLeaving.map((step) => LEAVING_STEPS[step].toLowerCase()).join(', ')}.</Alert>
      )}
      {leaving.resultsToCome > 0 && (
        <Alert severity="warning" sx={{ mb: 1.5 }}>
          {leaving.resultsToCome === 1 ? 'One order for tests or scans has' : `${leaving.resultsToCome} orders for tests or scans have`} no result yet. Tell the patient how they will hear.
        </Alert>
      )}
      {leaving.isRunning && !leaving.blood && <Alert severity="warning" sx={{ mb: 1.5 }}>Something given on the ward is still running. A nurse or doctor ends it on the patient’s page before the final bill.</Alert>}
      {leaving.blood?.running > 0 && <Alert severity="warning" sx={{ mb: 1.5 }}>Blood is still running. End it on the patient’s page, under Blood, before the final bill.</Alert>}
      {leaving.blood?.out > 0 && <Alert severity="warning" sx={{ mb: 1.5 }}>{leaving.blood.out === 1 ? 'One unit of blood was' : `${leaving.blood.out} units of blood were`} brought to the ward and not started. Send {leaving.blood.out === 1 ? 'it' : 'them'} back to the laboratory.</Alert>}
      <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
        {leaving.steps.map((item) => {
          const { step, check } = item
          const isDone = Boolean(check) && !check.isOutdated
          return (
            <Box component="li" key={step} sx={{ py: 0.75, '&:not(:first-of-type)': { borderTop: `1px solid ${tokens.lineSoft}` } }}>
              <Box component="label" sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, cursor: canTick ? 'pointer' : 'default' }}>
                <Checkbox checked={isDone} indeterminate={Boolean(check?.isOutdated)} disabled={!canTick || isBusy} onChange={() => change(item)} sx={{ p: 0.5, ml: -0.5 }} />
                <Box sx={{ pt: 0.5, minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 600 }}>{LEAVING_STEPS[step]}</Typography>
                  {step === 'MEDICINES_BACK' && !isDone && <Typography variant="body2" color="textSecondary">{countBack(leaving.medicines)}{check && '. This changed since it was ticked'}</Typography>}
                  {isDone && <Typography variant="body2" color="textSecondary">{check.doneBy}, {formatMoment(check.doneAt)}{check.note && `. ${check.note}`}</Typography>}
                </Box>
              </Box>
            </Box>
          )
        })}
      </Box>
      <FormDialogs {...dialogs} />
    </Panel>
  )
}

export default LeavingPanel
