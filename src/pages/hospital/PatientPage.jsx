import { useState } from 'react'
import { flushSync } from 'react-dom'
import { Link as RouterLink, useNavigate, useParams, useSearchParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import PatientDialog from '../../components/booking/PatientDialog.jsx'
import Columns from '../../components/common/Columns.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import ConsentsPanel from '../../components/record/ConsentsPanel.jsx'
import ContactsPanel from '../../components/record/ContactsPanel.jsx'
import DeathNotice from '../../components/record/DeathNotice.jsx'
import LetterSheet from '../../components/record/LetterSheet.jsx'
import DoctorsElsewherePanel from '../../components/record/DoctorsElsewherePanel.jsx'
import PapersPanel from '../../components/record/PapersPanel.jsx'
import PhotoButton from '../../components/record/PhotoButton.jsx'
import ProblemsPanel from '../../components/record/ProblemsPanel.jsx'
import ReferralsPanel from '../../components/record/ReferralsPanel.jsx'
import ResuscitationPanel from '../../components/record/ResuscitationPanel.jsx'
import VaccinationsPanel from '../../components/record/VaccinationsPanel.jsx'
import VisitsPanel from '../../components/record/VisitsPanel.jsx'
import WarningsPanel from '../../components/record/WarningsPanel.jsx'
import WoundsPanel from '../../components/record/WoundsPanel.jsx'
import TasksPanel from '../../components/team/TasksPanel.jsx'
import AllergiesPanel from '../../components/visit/AllergiesPanel.jsx'
import HistoryPanel from '../../components/visit/HistoryPanel.jsx'
import { DEATH_FIELDS, RECORD_VIEWS, referralFields, WARNING_KINDS } from '../../constants/record.js'
import { depositPath, patientAuditPath, patientInsurancePath, patientPath, ROUTES } from '../../constants/routes.js'
import { patientFacts } from '../../helper/patient.js'
import { consentForm, deathNote, referralLetter } from '../../helper/recordLetter.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useAddRecordAllergy, useColleagues, useRecord, useRecordForms, useRemoveRecordAllergy } from '../../hooks/useRecords.js'
import { formatPastDay, toLocalInput, toMoment } from '../../utils/hospitalTime.js'

const DIED = { DIED: { label: 'Died', color: 'default' } }

/**
 * One patient: what stays true from visit to visit. The front desk sees contacts,
 * visits and papers; nurses and doctors the medical side, in parts.
 */
function PatientPage() {
  const { patientId } = useParams()
  const { can } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { data: record, isPending, error } = useRecord(patientId)
  const isDoctor = can('consultation:write')
  const { data: colleagues } = useColleagues(isDoctor)
  const { ask, dialogs } = useRecordForms(patientId)
  const allergyChanges = { add: useAddRecordAllergy(), none: useAddRecordAllergy(), remove: useRemoveRecordAllergy() }
  const [isEditing, setIsEditing] = useState(false)
  const [letter, setLetter] = useState(null) // what is being printed

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { patient, hospital, contacts, papers, appointments, stays, warnings, toBook, health, notes } = record
  const isDesk = can('patient:manage')
  const views = Object.keys(RECORD_VIEWS).filter((key) => key !== 'referrals' || isDoctor)
  const view = views.includes(searchParams.get('view')) ? searchParams.get('view') : 'summary'

  const print = (write) => (entry) => {
    flushSync(() => setLetter(write(record, entry)))
    window.print()
  }

  const refer = () => {
    const requestKey = crypto.randomUUID()
    ask({
      title: `Refer ${patient.name}`,
      fields: referralFields(colleagues, health?.doctorsElsewhere),
      change: ({ to, toPlace, ...values }) => ({ part: 'referrals', values: { ...values, requestKey, ...(to === 'OUTSIDE' ? { toPlace } : { toDoctorId: Number(to) }) } }),
      submitLabel: 'Send referral',
      onSaved: () => navigate(patientPath(patient.id, 'referrals'), { replace: true }),
    })
  }
  const recordDeath = () =>
    ask({
      title: `Record the death of ${patient.name}`,
      text: 'Appointments, a bed asked for and planned operations are cancelled with it.',
      fields: DEATH_FIELDS,
      initialValues: { diedAt: toLocalInput() },
      change: (values) => ({ part: 'death', values: { ...values, diedAt: toMoment(values.diedAt) } }),
      submitLabel: 'Record death',
    })

  const people = <ContactsPanel contacts={contacts} ask={ask} />
  const paperwork = <PapersPanel patientId={patient.id} papers={papers} isDoctor={isDoctor} ask={ask} />
  const tasks = <TasksPanel patient={patient} />
  const visits = <VisitsPanel appointments={appointments} stays={stays} />

  return (
    <>
      <Box sx={{ '@media print': { display: 'none' } }}>
        <RecordHeader
          photo={<PhotoButton patient={patient} />}
          name={patient.name}
          status={patient.diedAt && <StatusChip status="DIED" meta={DIED} />}
          facts={[...patientFacts(patient), ['Born', patient.dateOfBirth && formatPastDay(patient.dateOfBirth)], ['Phone', patient.phone], ['Address', patient.address], ['Registered', formatPastDay(patient.createdAt)]]}
          action={
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {isDesk && <Button color="inherit" component={RouterLink} to={patientInsurancePath(patient.id)}>Insurance</Button>}
              {isDesk && can('deposit:view') && <Button color="inherit" component={RouterLink} to={depositPath(patient.id)}>Deposit</Button>}
              {can('audit:view') && <Button color="inherit" component={RouterLink} to={patientAuditPath(patient.id)}>Who opened it</Button>}
              {isDesk && <Button variant="outlined" onClick={() => setIsEditing(true)}>Edit</Button>}
              {isDesk && !patient.diedAt && <Button variant="contained" onClick={() => navigate(ROUTES.NEW_APPOINTMENT, { state: { patient } })}>Book</Button>}
              {isDoctor && !patient.diedAt && <Button color="inherit" onClick={recordDeath}>Record a death</Button>}
              {isDoctor && !patient.diedAt && <Button variant="contained" onClick={refer} disabled={!colleagues}>Refer</Button>}
            </Box>
          }
        />
        {patient.diedAt && <DeathNotice diedAt={patient.diedAt} death={health?.death} canChange={isDoctor} ask={ask} onPrint={print(deathNote)} />}
        {toBook?.map(({ id, toDoctor, isUrgent }) => (
          <Alert
            key={id}
            severity={isUrgent ? 'error' : 'info'}
            sx={{ mb: 2.5 }}
            action={<Button color="inherit" size="small" onClick={() => navigate(ROUTES.NEW_APPOINTMENT, { state: { patient, doctorId: toDoctor.id } })}>Book</Button>}
          >
            {isUrgent && 'Urgent: '}{toDoctor.name} has accepted this patient. Book an appointment with them.
          </Alert>
        ))}

        {!health && (
          <Columns side={<>{tasks}{people}{paperwork}</>} sideWidth="minmax(0, 1fr)">
            {warnings.map((warning) => (
              <Alert key={warning.id} severity="warning"><strong>{WARNING_KINDS[warning.kind]}:</strong> {warning.detail}</Alert>
            ))}
            {visits}
          </Columns>
        )}
        {health && (
          <>
            <Tabs value={view} onChange={(event, next) => setSearchParams(next === 'summary' ? {} : { view: next }, { replace: true })} variant="scrollable" allowScrollButtonsMobile sx={{ mb: 2.5 }}>
              {views.map((key) => (
                <Tab key={key} value={key} label={RECORD_VIEWS[key]} />
              ))}
            </Tabs>
            {view === 'summary' && (
              <Columns
                sideWidth="minmax(0, 1fr)"
                sideFirst
                side={
                  <>
                    <WarningsPanel warnings={warnings} ask={ask} />
                    <ResuscitationPanel decisions={health.resuscitations} canDecide={isDoctor} ask={ask} />
                    <AllergiesPanel id={patient.id} allergies={health.allergies} checked={health.allergiesChecked} canEdit {...allergyChanges} />
                  </>
                }
              >
                {tasks}
                {notes && <ProblemsPanel problems={notes.problems} ask={ask} />}
                <VaccinationsPanel vaccinations={health.vaccinations} ask={ask} />
                {people}
                <DoctorsElsewherePanel doctors={health.doctorsElsewhere} ask={ask} />
              </Columns>
            )}
            {view === 'visits' && (
              <Columns side={notes && <HistoryPanel history={notes.history} total={notes.historyTotal} />} sideWidth="minmax(0, 1fr)">
                {visits}
              </Columns>
            )}
            {view === 'wounds' && (
              <Columns>
                <WoundsPanel patientId={patient.id} wounds={health.wounds} ask={ask} />
              </Columns>
            )}
            {view === 'papers' && (
              <Columns side={<ConsentsPanel consents={health.consents} ask={ask} onPrint={print(consentForm)} />} sideWidth="minmax(0, 1fr)">
                {paperwork}
              </Columns>
            )}
            {view === 'referrals' && <ReferralsPanel referrals={notes.referrals} ask={ask} onPrint={print(referralLetter)} />}
          </>
        )}
        <FormDialogs {...dialogs} />
        {isEditing && (
          <PatientDialog
            patient={patient}
            onClose={() => setIsEditing(false)}
            onSaved={(answer) => {
              setIsEditing(false)
              dialogs.setNotice(answer.message ?? 'Saved')
            }}
          />
        )}
      </Box>
      {letter && <LetterSheet hospital={hospital} {...letter} />}
    </>
  )
}

export default PatientPage
