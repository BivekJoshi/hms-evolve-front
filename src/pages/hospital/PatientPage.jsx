import { Fragment, useState } from 'react'
import { Link as RouterLink, Navigate, useNavigate, useParams, useSearchParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import PatientDialog from '../../components/booking/PatientDialog.jsx'
import Columns from '../../components/common/Columns.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import BillsSection from '../../components/record/BillsSection.jsx'
import BloodSection from '../../components/record/BloodSection.jsx'
import CarePlansSection from '../../components/record/CarePlansSection.jsx'
import CertificatesSection from '../../components/record/CertificatesSection.jsx'
import ConsentsPanel from '../../components/record/ConsentsPanel.jsx'
import ContactsPanel from '../../components/record/ContactsPanel.jsx'
import DeathNotice from '../../components/record/DeathNotice.jsx'
import DoctorsElsewherePanel from '../../components/record/DoctorsElsewherePanel.jsx'
import DietSection from '../../components/record/DietSection.jsx'
import DosesSection from '../../components/record/DosesSection.jsx'
import LetterSheet from '../../components/record/LetterSheet.jsx'
import MaternitySection from '../../components/record/MaternitySection.jsx'
import MedicinesSection from '../../components/record/MedicinesSection.jsx'
import { DepositSection, InsuranceSection } from '../../components/record/MoneySections.jsx'
import NotesSection from '../../components/record/NotesSection.jsx'
import NowStrip from '../../components/record/NowStrip.jsx'
import OrdersSection from '../../components/record/OrdersSection.jsx'
import PackagesSection from '../../components/record/PackagesSection.jsx'
import PapersPanel from '../../components/record/PapersPanel.jsx'
import { PatientCard, Wristband } from '../../components/record/PatientPrintouts.jsx'
import PhotoButton from '../../components/record/PhotoButton.jsx'
import PhotosSection from '../../components/record/PhotosSection.jsx'
import ProblemsPanel from '../../components/record/ProblemsPanel.jsx'
import ReadingsSection from '../../components/record/ReadingsSection.jsx'
import RecordMenu from '../../components/record/RecordMenu.jsx'
import ReferralsPanel from '../../components/record/ReferralsPanel.jsx'
import ResuscitationPanel from '../../components/record/ResuscitationPanel.jsx'
import SafetyAlert from '../../components/record/SafetyAlert.jsx'
import StaysSection from '../../components/record/StaysSection.jsx'
import SummarySection from '../../components/record/SummarySection.jsx'
import TimelineSection from '../../components/record/TimelineSection.jsx'
import VaccinationsPanel from '../../components/record/VaccinationsPanel.jsx'
import VisitsPanel from '../../components/record/VisitsPanel.jsx'
import WarningsPanel from '../../components/record/WarningsPanel.jsx'
import WoundsPanel from '../../components/record/WoundsPanel.jsx'
import AllergiesPanel from '../../components/visit/AllergiesPanel.jsx'
import HistoryPanel from '../../components/visit/HistoryPanel.jsx'
import { EMERGENCY_MARKS } from '../../constants/emergency.js'
import { sayWeek } from '../../constants/maternity.js'
import { DEATH_FIELDS, RECORD_GROUPS, referralFields } from '../../constants/record.js'
import { patientAuditPath, patientPath, ROUTES } from '../../constants/routes.js'
import { newRequestKey } from '../../helper/billMath.js'
import { patientFacts } from '../../helper/patient.js'
import { consentForm, deathNote, referralLetter } from '../../helper/recordLetter.js'
import { useAuth } from '../../hooks/useAuth.js'
import { usePaper } from '../../hooks/usePaper.js'
import { useAddRecordAllergy, useColleagues, useRecord, useRecordForms, useRemoveRecordAllergy } from '../../hooks/useRecords.js'
import { formatPastDay, toLocalInput, toMoment } from '../../utils/hospitalTime.js'

const DIED = { DIED: { label: 'Died', color: 'default' } }
const HALF = 'minmax(0, 1fr)'

const PatientLink = ({ patient }) => <Link component={RouterLink} to={patientPath(patient.id)}>{patient.name}</Link>

/** One section of the record. `ask` shows its short forms, and `onPrint` takes what goes on paper. */
function RecordSection({ view, record, isDoctor, ask, onPrint }) {
  const { patient, hospital, contacts, papers, appointments, warnings, health, notes } = record
  const allergyChanges = { add: useAddRecordAllergy(), none: useAddRecordAllergy(), remove: useRemoveRecordAllergy() }
  const printLetter = (write) => (entry) => onPrint(<LetterSheet hospital={hospital} {...write(record, entry)} />)

  switch (view) {
    case 'history':
      return <TimelineSection record={record} />
    case 'visits':
      return <Columns side={notes && <HistoryPanel history={notes.history} total={notes.historyTotal} />} sideWidth={HALF}><VisitsPanel appointments={appointments} /></Columns>
    case 'notes':
      return <NotesSection record={record} isDoctor={isDoctor} onPrint={onPrint} />
    case 'problems':
      return <ProblemsPanel problems={notes.problems} ask={ask} />
    case 'allergies':
      return (
        <Columns side={<ResuscitationPanel decisions={health.resuscitations} canDecide={isDoctor} ask={ask} />} sideWidth={HALF}>
          <AllergiesPanel id={patient.id} allergies={health.allergies} checked={health.allergiesChecked} canEdit {...allergyChanges} />
          <WarningsPanel warnings={warnings} ask={ask} />
        </Columns>
      )
    case 'readings':
      return <ReadingsSection record={record} />
    case 'care-plans':
      return <CarePlansSection record={record} />
    case 'diet':
      return <DietSection record={record} />
    case 'wounds':
      return <Columns><WoundsPanel patientId={patient.id} wounds={health.wounds} ask={ask} /></Columns>
    case 'vaccinations':
      return <VaccinationsPanel vaccinations={health.vaccinations} ask={ask} />
    case 'blood':
      return <BloodSection record={record} />
    case 'maternity':
      return <MaternitySection record={record} />
    case 'certificates':
      return <CertificatesSection record={record} onPrint={onPrint} />
    case 'medicines':
      return <MedicinesSection record={record} isDoctor={isDoctor} onPrint={onPrint} />
    case 'doses':
      return <DosesSection record={record} />
    case 'lab':
      return <OrdersSection record={record} part="lab-orders" onPrint={onPrint} />
    case 'scans':
      return <OrdersSection record={record} part="imaging-orders" onPrint={onPrint} />
    case 'packages':
      return <PackagesSection patient={patient} />
    case 'referrals':
      return <ReferralsPanel referrals={notes.referrals} ask={ask} onPrint={printLetter(referralLetter)} />
    case 'stays':
      return <StaysSection record={record} />
    case 'papers':
      return (
        <Columns side={health && <ConsentsPanel consents={health.consents} ask={ask} onPrint={printLetter(consentForm)} />} sideWidth={HALF}>
          <PapersPanel patientId={patient.id} papers={papers} isDoctor={isDoctor} ask={ask} />
        </Columns>
      )
    case 'photos':
      return <PhotosSection record={record} ask={ask} />
    case 'contacts':
      return (
        <Columns side={health && <DoctorsElsewherePanel doctors={health.doctorsElsewhere} ask={ask} />} sideWidth={HALF}>
          <ContactsPanel contacts={contacts} ask={ask} />
        </Columns>
      )
    case 'bills':
      return <BillsSection record={record} />
    case 'deposit':
      return <DepositSection record={record} onPrint={onPrint} />
    case 'insurance':
      return <InsuranceSection record={record} />
    default:
      return <SummarySection record={record} ask={ask} />
  }
}

/**
 * One patient, in sections (constants/record.js RECORD_GROUPS): the front desk sees
 * visits, papers and money; nurses and doctors the medical side. Where the patient is
 * now and what to watch out for stay above whichever section is open.
 */
function PatientPage() {
  const { patientId } = useParams()
  const { can } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { data: record, isPending, error } = useRecord(patientId)
  const isDoctor = can('consultation:write')
  const { data: colleagues } = useColleagues(isDoctor)
  const { ask: askFor, dialogs } = useRecordForms(patientId)
  const [isEditing, setIsEditing] = useState(false)
  const [closed, setClosed] = useState(null) // { patientId, message } once a change has closed the record to this person
  const { paper, print } = usePaper()

  if (closed?.patientId === patientId) {
    return (
      <Alert severity="success" action={<Button color="inherit" size="small" component={RouterLink} to={ROUTES.REFERRALS}>Open referrals</Button>}>
        {closed.message}. This patient's record is no longer open to you.
      </Alert>
    )
  }
  if (isPending) return <PageLoader />
  // This record was joined to another one: that is the patient's.
  if (error?.code === 'JOINED' && error.data?.patientId) return <Navigate to={patientPath(error.data.patientId, searchParams.get('view'))} replace />
  if (error && !record) return <Alert severity="error">{error.message}</Alert>

  const ask = (form) => askFor({ ...form, onSaved: (answer) => (answer.record ? form.onSaved?.(answer) : setClosed({ patientId, message: answer.message })) })
  const { patient, hospital, now, warnings, toBook, health } = record
  const isDesk = can('patient:manage')
  const groups = RECORD_GROUPS.map(({ label, sections }) => ({ label, sections: sections.filter(({ needs, isFor }) => (!needs || can(needs)) && (!isFor || isFor(record))) })).filter(({ sections }) => sections.length)
  const asked = searchParams.get('view')
  const view = groups.some(({ sections }) => sections.some(({ key }) => key === asked)) ? asked : 'summary'
  const open = (key) => setSearchParams(key === 'summary' ? {} : { view: key }, { replace: true })

  const refer = () => {
    const requestKey = newRequestKey()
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

  return (
    <>
      <Box sx={{ '@media print': { display: 'none' } }}>
        <RecordHeader
          photo={<PhotoButton patient={patient} />}
          name={patient.name}
          status={(patient.diedAt || patient.isUnknown) && <>{patient.diedAt && <StatusChip status="DIED" meta={DIED} />}{patient.isUnknown && <StatusChip status="UNKNOWN" meta={EMERGENCY_MARKS} />}</>}
          facts={[
            ...patientFacts(patient),
            ['Born', patient.dateOfBirth && formatPastDay(patient.dateOfBirth)],
            ['Pregnant', health?.pregnancy && (sayWeek(health.pregnancy.week) ?? 'Yes, dates unknown')],
            ['Mother', health?.mother && (health.mother.canOpen ? <PatientLink patient={health.mother} /> : health.mother.name)],
            ['Children born here', health?.children.length > 0 && health.children.map((child, index) => <Fragment key={child.id}>{index > 0 && ', '}{child.canOpen ? <PatientLink patient={child} /> : child.name}</Fragment>)],
            ['Blood group', patient.bloodGroup],
            ['Phone', patient.phone],
            ['Email', patient.email],
            ['Address', patient.address],
            ['Identity card', patient.nationalId],
            ['Old number', patient.oldNumber],
            ['Registered', formatPastDay(patient.createdAt)],
          ]}
          action={
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {can('audit:view') && <Button color="inherit" component={RouterLink} to={patientAuditPath(patient.id)}>Who opened it</Button>}
              {health && <Button color="inherit" onClick={() => print(<Wristband patient={patient} health={health} />)}>Print wristband</Button>}
              {isDesk && !patient.diedAt && <Button color="inherit" onClick={() => print(<PatientCard patient={patient} hospital={hospital} />)}>Print card</Button>}
              {isDesk && <Button variant="outlined" onClick={() => setIsEditing(true)}>Edit</Button>}
              {isDesk && !patient.diedAt && <Button variant="contained" onClick={() => navigate(ROUTES.NEW_APPOINTMENT, { state: { patient } })}>Book</Button>}
              {isDoctor && !patient.diedAt && <Button color="inherit" onClick={recordDeath}>Record a death</Button>}
              {isDoctor && !patient.diedAt && <Button variant="contained" onClick={refer} disabled={!colleagues}>Refer</Button>}
            </Box>
          }
        />
        {patient.diedAt && <DeathNotice diedAt={patient.diedAt} death={health?.death} canChange={isDoctor} ask={ask} onPrint={(death) => print(<LetterSheet hospital={hospital} {...deathNote(record, death)} />)} />}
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
        <SafetyAlert patient={patient} warnings={warnings} health={health} />
        <NowStrip patient={patient} now={now} />

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: '188px minmax(0, 1fr)' }, gap: 2.5, alignItems: 'start' }}>
          <RecordMenu patientId={patient.id} groups={groups} current={view} onChoose={open} />
          <Box sx={{ minWidth: 0 }}>
            <RecordSection key={`${patient.id}-${view}`} view={view} record={record} isDoctor={isDoctor} ask={ask} onPrint={print} />
          </Box>
        </Box>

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
      {paper}
    </>
  )
}

export default PatientPage
