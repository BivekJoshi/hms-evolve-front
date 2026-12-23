import { useState } from 'react'
import { Link as RouterLink, useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import PaymentDialog from '../../components/billing/PaymentDialog.jsx'
import ActionRow from '../../components/common/ActionRow.jsx'
import Columns from '../../components/common/Columns.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import SearchPicker from '../../components/common/SearchPicker.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { CANCEL_TRIP_FIELDS, NEXT_STEP, sendField, TIME_FIELDS, TRIP_FIELDS, TRIP_STATE } from '../../constants/ambulance.js'
import { billPath, emergencyPath, patientPath } from '../../constants/routes.js'
import { describeArriving } from '../../helper/emergency.js'
import { useAmbulances, useCancelTrip, usePayTrip, useSaveTrip, useSendAmbulance, useTrip, useWriteTime } from '../../hooks/useAmbulances.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useArriving } from '../../hooks/useEmergency.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { formatMoney } from '../../utils/format.js'
import { formatMoment, toLocalInput, toMoment } from '../../utils/hospitalTime.js'

const NAME_FIELD = { name: 'patientName', label: 'Patient, if there is no record', full: true, hint: 'For example, a young man, unconscious' }

/** Who asked, where to, and who the patient is, which is often known later. */
function ChangeTripDialog({ trip, onClose }) {
  const [patient, setPatient] = useState(trip.patient)
  const save = useSaveTrip()
  const { id } = trip
  return (
    <FormDialog
      title="Change the trip"
      top={<Box sx={{ pt: 1, mb: 1.5 }}><SearchPicker label="Patient" value={patient} onChange={setPatient} useSearch={useArriving} getNote={describeArriving} disabled={Boolean(trip.paidBill)} /></Box>}
      fields={patient ? TRIP_FIELDS : [NAME_FIELD, ...TRIP_FIELDS]}
      initialValues={trip}
      mutation={save}
      toPayload={(values) => ({ id, ...values, patientId: patient?.id ?? null })}
      submitLabel="Save"
      onClose={onClose}
      onSaved={onClose}
    />
  )
}

/** One call for an ambulance, from the phone ringing until it is back, and what it costs. */
function AmbulanceTripPage() {
  const { tripId } = useParams()
  const { can } = useAuth()
  const { data: trip, isPending, error } = useTrip(tripId)
  const canWork = can('ambulance:trips')
  const { data: ambulances } = useAmbulances()
  const write = useWriteTime()
  const pay = usePayTrip()
  const dialogs = useFormDialog({ send: useSendAmbulance(), time: useWriteTime(), cancel: useCancelTrip() })
  const [open, setOpen] = useState(null) // 'change' | 'pay' | null

  if (isPending) return <PageLoader />
  if (error && !trip) return <Alert severity="error">{error.message}</Alert>

  const { id, state, patient, ambulance, paidBill, emergencyVisits } = trip
  const next = NEXT_STEP[state]
  const isOpen = !['DONE', 'CANCELLED'].includes(state)
  const hasGone = Boolean(trip.leftAt) && state !== 'CANCELLED'
  const times = [
    { label: 'Asked', at: trip.askedAt },
    { label: 'Left', at: trip.leftAt, step: !trip.reachedAt && !trip.backAt && 'LEFT' },
    { label: 'Got to the patient', at: trip.reachedAt, step: !trip.backAt && 'REACHED' },
    { label: 'Back', at: trip.backAt, step: 'BACK' },
  ].filter(({ at }) => at)

  const send = () =>
    dialogs.open('send', { title: ambulance ? 'Send another ambulance' : 'Send an ambulance', text: ambulances?.some((item) => item.state === 'FREE') ? undefined : 'None is free now.', fields: [sendField(ambulances ?? [], { required: true })], toPayload: (values) => ({ id, ambulanceId: Number(values.ambulanceId) }), submitLabel: 'Choose' })
  const setTime = ({ step, label, at }) =>
    dialogs.open('time', { title: label, fields: TIME_FIELDS, initialValues: { at: toLocalInput(at) }, toPayload: (values) => ({ id, step, at: toMoment(values.at) }), submitLabel: 'Save' })
  const cancel = () => dialogs.open('cancel', { title: 'Cancel this trip?', text: 'The ambulance is free again.', fields: CANCEL_TRIP_FIELDS, toPayload: (values) => ({ id, ...values }), submitLabel: 'Cancel trip' })

  return (
    <>
      <RecordHeader
        name={`${trip.pickUp} to ${trip.destination}`}
        status={<StatusChip status={state} meta={TRIP_STATE} />}
        facts={[
          ['Patient', patient ? (can('record:view') ? <Link component={RouterLink} to={patientPath(patient.id)}>{patient.name}</Link> : patient.name) : (trip.patientName ?? 'Not known')],
          ['Asked by', trip.callerName],
          ['Phone', trip.callerPhone && <Link href={`tel:${trip.callerPhone}`}>{trip.callerPhone}</Link>],
          ['Ambulance', ambulance?.plateNo],
          ['Driver', trip.driverName],
          ['Phone in the ambulance', ambulance?.driverPhone && <Link href={`tel:${ambulance.driverPhone}`}>{ambulance.driverPhone}</Link>],
          ['Written down by', trip.createdBy],
        ]}
        action={canWork && state !== 'CANCELLED' && <Button variant="outlined" onClick={() => setOpen('change')}>Change</Button>}
      />
      {trip.note && <Alert severity="info" sx={{ mb: 2.5 }}>{trip.note}</Alert>}
      <Columns
        side={
          can('bill:view') && (
            <Panel title="Charge">
              <ActionRow>
                {paidBill && <Typography>Paid: {formatMoney(paidBill.total)}</Typography>}
                {!paidBill && !patient && <Typography color="textSecondary">Only a patient with a record can get a bill. Say who it was under “Change”.</Typography>}
                {!paidBill && patient && !hasGone && <Typography color="textSecondary">There is nothing to pay before it has left.</Typography>}
                {!paidBill && patient && hasGone && <Typography color="textSecondary">Not charged yet. Choose the price from the price list.</Typography>}
                {!paidBill && patient && hasGone && can('bill:create') && (
                  <Button
                    variant="contained"
                    onClick={() => {
                      pay.reset()
                      setOpen('pay')
                    }}
                  >
                    Take payment
                  </Button>
                )}
                {paidBill && <Button variant="outlined" component={RouterLink} to={billPath(paidBill.id)}>Open bill {paidBill.billNo}</Button>}
              </ActionRow>
            </Panel>
          )
        }
      >
        <Panel title="The trip">
          {times.map((item) => (
            <Box key={item.label} sx={{ display: 'flex', alignItems: 'center', gap: 2, minHeight: 40 }}>
              <Typography color="textSecondary" sx={{ flex: '0 1 170px' }}>{item.label}</Typography>
              <Typography sx={{ fontWeight: 600 }}>{formatMoment(item.at)}</Typography>
              {canWork && isOpen && item.step && <Button size="small" color="inherit" onClick={() => setTime(item)}>Correct</Button>}
            </Box>
          ))}
          <Box sx={{ mt: 2 }}>
            <ActionRow>
              {write.isError && <Alert severity="error">{write.error.message}</Alert>}
              {state === 'CANCELLED' && <Alert severity="info">Cancelled by {trip.cancelledBy}, {formatMoment(trip.cancelledAt)}: {trip.cancelReason}</Alert>}
              {canWork && !ambulance && isOpen && <Button variant="contained" size="large" onClick={send}>Send an ambulance</Button>}
              {canWork && next && <Button variant="contained" size="large" loading={write.isPending} onClick={() => write.mutate({ id, step: next.step })}>{next.label}</Button>}
              {canWork && state === 'READY' && <Button variant="outlined" size="large" onClick={send}>Send another one</Button>}
              {emergencyVisits.map((visit) => can('emergency:view') && <Button key={visit.id} variant="outlined" size="large" component={RouterLink} to={emergencyPath(visit.id)}>Open emergency visit {visit.emergencyNo}</Button>)}
              {canWork && isOpen && emergencyVisits.length === 0 && <Button color="error" onClick={cancel}>Cancel trip</Button>}
            </ActionRow>
          </Box>
        </Panel>
      </Columns>
      <FormDialogs {...dialogs} />
      {open === 'change' && <ChangeTripDialog trip={trip} onClose={() => setOpen(null)} />}
      {open === 'pay' && (
        <PaymentDialog patientId={patient.id} patientName={patient.name} mutation={pay} toRequest={(payment) => ({ id, payment })} submitLabel="Take payment" onClose={() => setOpen(null)} onSaved={() => setOpen(null)} />
      )}
    </>
  )
}

export default AmbulanceTripPage
