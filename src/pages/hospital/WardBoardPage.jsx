import { useState } from 'react'
import { Link as RouterLink, useSearchParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import DataTable from '../../components/common/DataTable.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import OnPaper from '../../components/common/OnPaper.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import DosesDue from '../../components/ward/DosesDue.jsx'
import WardHandover from '../../components/ward/WardHandover.jsx'
import { describeVitals } from '../../constants/visit.js'
import { SURGERY_STATUS } from '../../constants/theatre.js'
import { surgeryPath, wardChartPath } from '../../constants/routes.js'
import { handoverFields } from '../../constants/wardChart.js'
import { newRequestKey } from '../../helper/billMath.js'
import { dosesDue, lateOn } from '../../helper/wardRound.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useGiveWard, usePatientBoard, useTakeWard } from '../../hooks/useWardChart.js'
import { describeAge, formatDay, formatMoment, formatPaperMoment, formatTime } from '../../utils/hospitalTime.js'

const columns = [
  { label: 'Bed', nowrap: true, render: (row) => <Typography sx={{ fontWeight: 700, fontSize: '1.1rem' }}>{row.bedName}</Typography> },
  {
    label: 'Patient',
    render: (row) => {
      return (
        <>
          <Link component={RouterLink} to={wardChartPath(row.id)} sx={{ fontWeight: 600 }}>{row.patient.name}</Link>
          <Typography variant="body2" color="textSecondary">{[describeAge(row.patient), `No. ${row.patient.patientNo}`, row.doctor.name].filter(Boolean).join(' · ')}</Typography>
          {row.nurse && <Typography variant="body2">Nurse: {row.nurse.name}</Typography>}
          {row.surgery && (
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              <Link component={RouterLink} to={surgeryPath(row.surgery.id)}>{row.surgery.operation}</Link>: {row.surgery.status === 'PLANNED' ? `${formatMoment(row.surgery.startsAt)}, ${row.surgery.room}` : SURGERY_STATUS[row.surgery.status].label.toLowerCase()}
            </Typography>
          )}
          {!row.readyAt && row.homeOn && <Typography variant="body2" color="textSecondary">Goes home about {formatDay(row.homeOn)}</Typography>}
          {row.readyAt && <Typography variant="body2" sx={{ color: 'primary.main', fontWeight: 600 }}>Ready to go home</Typography>}
        </>
      )
    },
  },
  {
    label: 'Allergies',
    render: (row) => {
      if (row.allergies.length) return <Typography sx={{ color: 'error.main', fontWeight: 600 }}>{row.allergies.join(', ')}</Typography>
      return <Typography color="textSecondary">{row.allergiesChecked ? 'None' : 'Not asked yet'}</Typography>
    },
  },
  {
    label: 'Last readings',
    render: (row) => (
      <>
        {row.vitals ? (
          <>
            <Typography variant="body2">{describeVitals(row.vitals).map(([, text]) => text).join(', ')}</Typography>
            <Typography variant="body2" color="textSecondary">{formatMoment(row.vitals.createdAt)}</Typography>
          </>
        ) : (
          <Typography color="textSecondary">None yet</Typography>
        )}
        {row.nextReadingAt && (
          <Typography variant="body2" sx={{ fontWeight: 600, color: row.isReadingDue ? 'error.main' : 'text.secondary' }}>
            {row.isReadingDue ? 'Due since' : 'Next at'} {formatMoment(row.nextReadingAt)}
          </Typography>
        )}
      </>
    ),
  },
  {
    label: 'Late doses',
    render: (row) =>
      row.lateDoses.length === 0 ? (
        <Typography color="textSecondary">—</Typography>
      ) : (
        row.lateDoses.map((dose) => (
          <Typography key={dose.name} variant="body2" sx={{ color: 'error.main' }}>
            <strong>{dose.name}</strong>, since {formatMoment(dose.dueAt)}
          </Typography>
        ))
      ),
  },
  {
    label: 'For the next shift',
    render: (row) => (
      <>
        {row.handover && (
          <>
            <Typography sx={{ whiteSpace: 'pre-line' }}>{row.handover.text}</Typography>
            <Typography variant="body2" color="textSecondary">{row.handover.writtenBy}, {formatMoment(row.handover.createdAt)}</Typography>
          </>
        )}
        {row.openPlans > 0 && <Typography variant="body2">{row.openPlans === 1 ? '1 care plan' : `${row.openPlans} care plans`}</Typography>}
        {!row.handover && !row.openPlans && <Typography color="textSecondary">—</Typography>}
      </>
    ),
  },
]

const ALL = 'ALL'

/** Everyone in the hospital, bed by bed: what a shift reads first, and hands on at its end. */
function WardBoardPage() {
  const { user } = useAuth()
  const { data: wards, isPending, error, dataUpdatedAt } = usePatientBoard()
  const take = useTakeWard()
  const dialogs = useFormDialog({ give: useGiveWard() })
  const [wardId, setWardId] = useState(ALL)
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = searchParams.get('tab') === 'DOSES' ? 'DOSES' : 'PATIENTS'
  const [onlyMine, setOnlyMine] = useState(false)

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const isMine = (row) => row.nurse?.id === user.id
  const hasMine = wards.some((ward) => ward.patients.some(isMine))
  const isFiltered = onlyMine && hasMine
  const shown = wards
    .filter((ward) => wardId === ALL || ward.id === wardId)
    .map((ward) => (isFiltered ? { ...ward, shownPatients: ward.patients.filter(isMine) } : { ...ward, shownPatients: ward.patients }))
    .filter((ward) => ward.shownPatients.length > 0)
  const doses = dosesDue(shown.map((ward) => ({ ...ward, patients: ward.shownPatients })), dataUpdatedAt)

  const giveWard = (ward) => {
    const late = lateOn(ward)
    const parts = [late.doses && (late.doses === 1 ? 'one dose' : `${late.doses} doses`), late.readings && (late.readings === 1 ? 'readings of one patient' : `readings of ${late.readings} patients`)].filter(Boolean)
    const requestKey = newRequestKey()
    dialogs.open('give', {
      title: `Hand over ${ward.name}`,
      text: parts.length
        ? `Still late on this ward: ${parts.join(' and ')}. Give them first if you can, or write why.`
        : 'Nothing is late on this ward. Who comes next sees this and what you wrote about each patient.',
      fields: handoverFields(parts.length > 0),
      toPayload: (values) => ({ wardId: ward.id, requestKey, ...values }),
      submitLabel: 'Hand over',
    })
  }

  return (
    <Box>
      <PageHeader
        title="Ward board"
        description={<>As of <OnPaper paper={formatPaperMoment(dataUpdatedAt)}>{formatDay(dataUpdatedAt)}, {formatTime(dataUpdatedAt)}</OnPaper></>}
        action={
          <Button variant="outlined" color="inherit" startIcon={<PrintOutlined />} onClick={() => window.print()}>
            Print for handover
          </Button>
        }
      />
      {wards.length === 0 && <Alert severity="info">Nobody is in the hospital.</Alert>}
      {take.isError && <Alert severity="error" sx={{ mb: 2 }} onClose={take.reset}>{take.error.message}</Alert>}
      {wards.length > 0 && (
        <Box sx={{ mb: 2.5, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, '@media print': { display: 'none' } }}>
          <Tabs value={tab} onChange={(event, next) => setSearchParams(next === 'DOSES' ? { tab: next } : {}, { replace: true })}>
            <Tab value="PATIENTS" label="Patients" />
            <Tab value="DOSES" label={doses.length ? `Medicines due (${doses.length})` : 'Medicines due'} />
          </Tabs>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
            {hasMine && (
              <ToggleButton value="mine" size="small" selected={onlyMine} onChange={() => setOnlyMine(!onlyMine)}>
                My patients
              </ToggleButton>
            )}
            {wards.length > 1 && (
              <ToggleButtonGroup exclusive size="small" value={wardId} onChange={(event, next) => next !== null && setWardId(next)} aria-label="Ward" sx={{ flexWrap: 'wrap' }}>
                <ToggleButton value={ALL}>All wards</ToggleButton>
                {wards.map((ward) => (
                  <ToggleButton key={ward.id} value={ward.id}>{ward.name}</ToggleButton>
                ))}
              </ToggleButtonGroup>
            )}
          </Box>
        </Box>
      )}
      {tab === 'DOSES' && wards.length > 0 && <DosesDue doses={doses} onRecorded={dialogs.setNotice} />}
      {tab === 'PATIENTS' &&
        shown.map((ward) => (
          <Box key={ward.id} component="section" sx={{ mb: 3 }}>
            <WardHandover
              ward={ward}
              onGive={giveWard}
              onTake={({ id }) => take.mutate({ id }, { onSuccess: ({ message }) => dialogs.setNotice(message) })}
              isTaking={take.isPending && take.variables?.id === ward.handover?.id}
            />
            <DataTable query={{ data: ward.shownPatients }} columns={columns} empty="" />
          </Box>
        ))}
      <FormDialogs {...dialogs} />
    </Box>
  )
}

export default WardBoardPage
