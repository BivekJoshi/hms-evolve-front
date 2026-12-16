import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import FluidChart from './FluidChart.jsx'
import MedicineChart from './MedicineChart.jsx'
import { DoseDialog } from './RecordDose.jsx'
import Columns from '../common/Columns.jsx'
import FormDialogs from '../common/FormDialogs.jsx'
import PageLoader from '../common/PageLoader.jsx'
import Panel from '../common/Panel.jsx'
import {
  END_PLAN_FIELDS,
  fluidFields,
  FLUIDS_IN,
  FLUIDS_OUT,
  MISTAKE_FIELDS,
  NURSING_NOTES,
  nursingNoteFields,
  PLAN_FIELDS,
  READINGS_FIELDS,
  STOP_FIELDS,
  toReadings,
} from '../../constants/wardChart.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import {
  useCancelFluid,
  useCancelMedicine,
  useEndPlan,
  useRecordFluid,
  useSetReadings,
  useStartPlan,
  useStopMedicine,
  useWardChart,
  useWriteNursingNote,
} from '../../hooks/useWardChart.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoment, hasPassed, toLocalInput, toMoment } from '../../utils/hospitalTime.js'

/** When readings are due, and how often. */
function ReadingsDue({ chart, onChange }) {
  const { readingsEvery, nextReadingAt, isHere } = chart
  const isDue = isHere && nextReadingAt && hasPassed(nextReadingAt)
  return (
    <Panel title="Readings due" action={isHere && <Button size="small" variant="outlined" onClick={onChange}>Change</Button>}>
      {!readingsEvery && <Typography color="textSecondary">No schedule.</Typography>}
      {readingsEvery && (
        <>
          <Typography sx={{ fontWeight: 700, fontSize: '1.1rem', color: isDue ? 'error.main' : 'text.primary' }}>
            {isDue ? 'Due since ' : 'Next at '}
            {formatMoment(nextReadingAt)}
          </Typography>
          <Typography variant="body2" color="textSecondary">{readingsEvery === 1 ? 'Every hour' : `Every ${readingsEvery} hours`}</Typography>
        </>
      )}
    </Panel>
  )
}

/** A nurse's part of a stay: medicines given, fluids, notes for the next shift, and care plans. */
function WardChart({ admissionId, patient }) {
  const { can } = useAuth()
  const { data: chart, isPending, error } = useWardChart(admissionId)
  const [giving, setGiving] = useState(null) // a medicine, while one of its doses is written down
  const dialogs = useFormDialog({
    cancelMedicine: useCancelMedicine(),
    stop: useStopMedicine(),
    fluid: useRecordFluid(),
    cancelFluid: useCancelFluid(),
    note: useWriteNursingNote(),
    plan: useStartPlan(),
    endPlan: useEndPlan(),
    readings: useSetReadings(),
  })

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const id = chart.admissionId
  const { isHere, medicines, fluidDays, fluids, notes, plans } = chart
  const { open } = dialogs

  const addFluid = (title, kinds) => {
    const requestKey = newRequestKey()
    open('fluid', {
      title,
      fields: fluidFields(kinds),
      initialValues: { kind: Object.keys(kinds)[0], measuredAt: toLocalInput() },
      toPayload: ({ measuredAt, ...values }) => ({ id, requestKey, measuredAt: toMoment(measuredAt), ...values }),
      submitLabel: 'Add',
    })
  }
  const cancelEntry = (name, entry) =>
    open(name, { title: 'Entered by mistake?', fields: MISTAKE_FIELDS, toPayload: (values) => ({ id, entryId: entry.id, ...values }), submitLabel: 'Cancel entry' })
  const writeNote = () => {
    const requestKey = newRequestKey()
    open('note', { title: 'Nursing note', fields: nursingNoteFields, initialValues: { kind: 'NOTE' }, toPayload: (values) => ({ id, requestKey, ...values }), submitLabel: 'Save note' })
  }
  const addPlan = () => {
    const requestKey = newRequestKey()
    open('plan', { title: 'Care plan', fields: PLAN_FIELDS, toPayload: (values) => ({ id, requestKey, ...values }), submitLabel: 'Add' })
  }

  return (
    <>
      <Columns
        side={
          <>
            <ReadingsDue
              chart={chart}
              onChange={() => open('readings', { title: 'How often to take readings', fields: READINGS_FIELDS, initialValues: { hours: chart.readingsEvery ?? 0 }, toPayload: (values) => ({ id, ...toReadings(values) }), submitLabel: 'Save' })}
            />
            <Panel title="Nursing notes" action={isHere && <Button size="small" variant="contained" onClick={writeNote}>Write note</Button>}>
              {notes.length === 0 && <Typography color="textSecondary">None yet.</Typography>}
              {notes.map((note) => (
                <Box key={note.id} sx={{ py: 1.25, borderTop: `1px solid ${tokens.line}` }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: note.kind === 'HANDOVER' ? tokens.amberInk : 'text.secondary' }}>{NURSING_NOTES[note.kind]}</Typography>
                  <Typography sx={{ whiteSpace: 'pre-line' }}>{note.text}</Typography>
                  <Typography variant="body2" color="textSecondary">{note.writtenBy}, {formatMoment(note.createdAt)}</Typography>
                </Box>
              ))}
            </Panel>
            <Panel title="Care plans" action={isHere && <Button size="small" variant="outlined" onClick={addPlan}>Add</Button>}>
              {plans.length === 0 && <Typography color="textSecondary">None.</Typography>}
              {plans.map((plan) => (
                <Box key={plan.id} sx={{ py: 1.25, borderTop: `1px solid ${tokens.line}`, opacity: plan.endedAt ? 0.75 : 1 }}>
                  <Typography sx={{ fontWeight: 700 }}>{plan.problem}</Typography>
                  {plan.goal && <Typography variant="body2">Goal: {plan.goal}</Typography>}
                  <Typography sx={{ whiteSpace: 'pre-line' }}>{plan.actions}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    {plan.endedAt ? `Ended ${formatMoment(plan.endedAt)} by ${plan.endedBy}: ${plan.outcome}` : `${plan.startedBy}, ${formatMoment(plan.createdAt)}`}
                  </Typography>
                  {isHere && !plan.endedAt && (
                    <Button size="small" color="inherit" sx={{ ml: -1 }} onClick={() => open('endPlan', { title: plan.problem, fields: END_PLAN_FIELDS, toPayload: (values) => ({ id, entryId: plan.id, ...values }), submitLabel: 'End plan' })}>
                      End this plan
                    </Button>
                  )}
                </Box>
              ))}
            </Panel>
          </>
        }
      >
        <MedicineChart
          medicines={medicines}
          canRecord={isHere}
          canStop={isHere && can('consultation:write')}
          onRecord={setGiving}
          onStop={(medicine) => open('stop', { title: `Stop ${medicine.name}?`, text: 'Nurses can’t give it from now on.', fields: STOP_FIELDS, toPayload: (values) => ({ id, prescribedId: medicine.id, ...values }), submitLabel: 'Stop medicine' })}
          onMistake={(entry) => cancelEntry('cancelMedicine', entry)}
        />
        <FluidChart days={fluidDays} entries={fluids} canRecord={isHere} onIn={() => addFluid('Fluid in', FLUIDS_IN)} onOut={() => addFluid('Fluid out', FLUIDS_OUT)} onMistake={(entry) => cancelEntry('cancelFluid', entry)} />
      </Columns>
      {giving && (
        <DoseDialog
          chart={chart}
          medicine={giving}
          patient={patient}
          onClose={() => setGiving(null)}
          onSaved={({ message }) => {
            setGiving(null)
            dialogs.setNotice(message)
          }}
        />
      )}
      <FormDialogs {...dialogs} />
    </>
  )
}

export default WardChart
