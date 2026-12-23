import Figures, { Figure } from '../common/Figures.jsx'
import { ROUTES } from '../../constants/routes.js'
import { useAdmissions } from '../../hooks/useAdmissions.js'
import { useWaitingPatients } from '../../hooks/useAppointments.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useEmergencyAtStart } from '../../hooks/useEmergency.js'
import { useImagingOrders } from '../../hooks/useImaging.js'
import { useLabOrders } from '../../hooks/useLab.js'
import { usePrescriptions } from '../../hooks/usePharmacy.js'
import { useRecentIncome } from '../../hooks/useReport.js'
import { formatMoney } from '../../utils/format.js'
import { hospitalDay } from '../../utils/hospitalTime.js'

/** How many there are of one status: undefined while loading, a dash if it could not be read. */
const countOf = ({ data, error }, status) => (error ? '—' : data && (data.counts[status] ?? 0))

/** Only while there is somebody: not every hospital has an emergency department. */
function EmergencyFigure() {
  const { data: board } = useEmergencyAtStart()
  if (!board || board.visits.length + board.coming.length + board.waitingForBed.length === 0) return null
  const alone = board.visits.filter((visit) => !visit.doctor).length
  const note = [
    alone > 0 && `${alone} without a doctor`,
    board.coming.length > 0 && `${board.coming.length} on the way`,
    board.waitingForBed.length > 0 && `${board.waitingForBed.length} waiting for a bed`,
  ].filter(Boolean)
  return <Figure label="In emergency" value={board.visits.length} note={note.join(', ') || 'Each with a doctor'} to={ROUTES.EMERGENCY} />
}

function AppointmentFigures() {
  const query = useWaitingPatients()
  return (
    <>
      <Figure
        label="Waiting to be seen"
        value={countOf(query, 'CHECKED_IN')}
        note={query.data && `${query.data.counts.COMPLETED ?? 0} seen so far`}
        to={`${ROUTES.APPOINTMENTS}?status=CHECKED_IN`}
      />
      <Figure label="Booked, not here yet" value={countOf(query, 'BOOKED')} note="Today" to={`${ROUTES.APPOINTMENTS}?status=BOOKED`} />
    </>
  )
}

function AdmissionFigure({ seesRequests }) {
  const query = useAdmissions({ page: 1, status: 'ADMITTED' })
  const { READY: ready = 0, REQUESTED: requested = 0 } = query.data?.counts ?? {}
  const note = [ready > 0 && `${ready} ready to go home`, seesRequests && requested > 0 && `${requested} waiting for a bed`].filter(Boolean).join(', ')
  return <Figure label="In the hospital" value={countOf(query, 'ADMITTED')} note={query.data && (note || 'Nobody is leaving yet')} to={ROUTES.ADMISSIONS} />
}

function LabDeskFigure() {
  const query = useLabOrders({ page: 1, status: 'UNPAID' }, { live: true })
  return <Figure label="Lab orders to pay" value={countOf(query, 'UNPAID')} note="Before the sample is taken" to={`${ROUTES.LAB}?status=UNPAID`} />
}

function LabBenchFigures() {
  const query = useLabOrders({ page: 1, status: 'WAITING' }, { live: true })
  return (
    <>
      <Figure label="Samples to take" value={countOf(query, 'WAITING')} to={`${ROUTES.LAB}?status=WAITING`} />
      <Figure label="Results to enter" value={countOf(query, 'SAMPLED')} to={`${ROUTES.LAB}?status=SAMPLED`} />
    </>
  )
}

function ImagingFigures() {
  const query = useImagingOrders({ page: 1, status: 'WAITING' }, { live: true })
  return (
    <>
      <Figure label="Pictures to take" value={countOf(query, 'WAITING')} to={`${ROUTES.IMAGING}?status=WAITING`} />
      <Figure label="Reports to write" value={countOf(query, 'TAKEN')} to={`${ROUTES.IMAGING}?status=TAKEN`} />
    </>
  )
}

function PrescriptionFigure() {
  const query = usePrescriptions({ page: 1, day: hospitalDay(), status: 'WAITING' }, { live: true })
  return <Figure label="Prescriptions to fill" value={countOf(query, 'WAITING')} note={query.data && `${query.data.counts.DONE ?? 0} filled today`} to={ROUTES.PHARMACY} />
}

function IncomeFigure() {
  const { data, error } = useRecentIncome()
  const today = data?.days.find((row) => row.day === hospitalDay())
  const bills = today?.bills ?? 0
  const value = error ? '—' : data && formatMoney(today?.earned ?? 0)
  return <Figure label="Earned today" value={value} note={data && `${bills} ${bills === 1 ? 'bill' : 'bills'}`} to={ROUTES.REPORTS} />
}

/** The numbers this person works from. Each opens the list behind it. */
function TodayFigures() {
  const { can } = useAuth()
  return (
    <Figures>
      {can('emergency:view') && <EmergencyFigure />}
      {can('appointment:view') && <AppointmentFigures />}
      {can('pharmacy:dispense') && <PrescriptionFigure />}
      {can('admission:view') && <AdmissionFigure seesRequests={can('admission:manage')} />}
      {can('lab:work') && <LabBenchFigures />}
      {can('lab:view') && !can('lab:work') && <LabDeskFigure />}
      {can('imaging:work') && <ImagingFigures />}
      {can('report:view') && <IncomeFigure />}
    </Figures>
  )
}

export default TodayFigures
