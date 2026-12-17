import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Typography from '@mui/material/Typography'
import AppointmentStatus from '../../components/booking/AppointmentStatus.jsx'
import DataTable from '../../components/common/DataTable.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import { CALL_FIELDS, CALL_OUTCOMES, REMINDER_KINDS } from '../../constants/team.js'
import { appointmentPath, patientPath, ROUTES } from '../../constants/routes.js'
import { useAppointmentAction } from '../../hooks/useAppointments.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useAddCall, useCalls, useReminders } from '../../hooks/useTeam.js'
import { formatMoment, formatPastDay } from '../../utils/hospitalTime.js'

const patientColumn = { label: 'Patient', render: ({ patient }) => <Link component={RouterLink} to={patientPath(patient.id)} sx={{ fontWeight: 600 }}>{patient.name}</Link> }
const phoneLink = (phone) => <Link href={`tel:${phone}`} underline="hover" sx={{ whiteSpace: 'nowrap' }}>{phone}</Link>

/** Patients still to phone about one thing. While the next list loads, this is still the one before. */
function ToCall({ query, tab, onPageChange, openCall }) {
  const navigate = useNavigate()
  const kind = query.data?.kind ?? tab
  const columns = [
    patientColumn,
    {
      label: 'Phone',
      render: ({ patient, contact }) => (
        <>
          {patient.phone ? phoneLink(patient.phone) : !contact && 'No number'}
          {contact && <Typography variant="body2" color="textSecondary">{contact.name} ({contact.relation.toLowerCase()}): {phoneLink(contact.phone)}</Typography>}
        </>
      ),
    },
    kind === 'APPOINTMENT'
      ? { label: 'Booked for', nowrap: true, render: (row) => <Link component={RouterLink} to={appointmentPath(row.id)}>{formatMoment(row.at)}</Link> }
      : { label: kind === 'FOLLOW_UP' ? 'Back by' : 'Due', nowrap: true, render: (row) => formatPastDay(row.day) },
    ...(kind === 'VACCINATION' ? [] : [{ label: 'Doctor', render: (row) => <>{row.doctor.name}{row.doctorAway && <AppointmentStatus appointment={row} />}</> }]),
    {
      label: 'Calls',
      render: ({ calls }) =>
        calls.length === 0 ? '—' : (
          <>
            <StatusChip status={calls[0].outcome} meta={CALL_OUTCOMES} />
            <Typography variant="body2" color="textSecondary">{[calls.length > 1 && `Called ${calls.length} times`, formatMoment(calls[0].createdAt), calls[0].by, calls[0].note].filter(Boolean).join(' · ')}</Typography>
          </>
        ),
    },
    {
      label: 'Actions',
      align: 'right',
      nowrap: true,
      render: (row) => (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          {kind !== 'APPOINTMENT' && <Button size="small" color="inherit" onClick={() => navigate(ROUTES.NEW_APPOINTMENT, { state: { patient: row.patient, doctorId: row.doctor?.id } })}>Book</Button>}
          <Button size="small" variant="outlined" onClick={() => openCall(row)}>Write down call</Button>
        </Box>
      ),
    },
  ]
  return <DataTable query={query} columns={columns} empty={REMINDER_KINDS[kind].empty} onPageChange={onPageChange} />
}

/** The calls that were made, newest first. */
function CallsMade() {
  const [page, setPage] = useState(1)
  const columns = [
    patientColumn,
    { label: 'About', render: (row) => REMINDER_KINDS[row.kind].about },
    { label: 'Outcome', render: (row) => <><StatusChip status={row.outcome} meta={CALL_OUTCOMES} />{row.note && <Typography variant="body2" color="textSecondary">{row.note}</Typography>}</> },
    { label: 'Called', render: (row) => <>{formatMoment(row.createdAt)}<Typography variant="body2" color="textSecondary">{row.by}</Typography></> },
  ]
  return <DataTable query={useCalls({ page })} columns={columns} empty="No calls written down yet." onPageChange={setPage} />
}

/** Patients to phone: booked for the next days, due back, or due for a vaccination. */
function RemindersPage() {
  const { can } = useAuth()
  const [tab, setTab] = useState('APPOINTMENT')
  const [page, setPage] = useState(1)
  const query = useReminders({ kind: tab === 'CALLS' ? 'APPOINTMENT' : tab, page })
  const { open, ...dialogs } = useFormDialog({ call: useAddCall(), cancel: useAppointmentAction() })
  const counts = query.data?.counts ?? {}

  /** Somebody who isn't coming shouldn't keep a time that another patient could have. */
  const askToCancel = (row) =>
    open('cancel', {
      title: `Cancel the appointment of ${row.patient.name}?`,
      text: `They aren't coming. ${row.doctor.name}, ${formatMoment(row.at)}, becomes free for someone else.`,
      fields: [],
      toPayload: () => ({ id: row.id, action: 'cancel', reason: 'Said on the phone that they are not coming' }),
      submitLabel: 'Cancel appointment',
    })

  const openCall = (row) =>
    open('call', {
      title: `Call to ${row.patient.name}`,
      text: row.patient.phone ?? (row.contact ? `${row.contact.name}, ${row.contact.phone}` : undefined),
      fields: CALL_FIELDS,
      toPayload: (values) => ({ ...values, kind: row.kind, sourceId: row.id }),
      submitLabel: 'Save call',
      onSaved: ({ outcome }) => outcome === 'DECLINED' && row.kind === 'APPOINTMENT' && can('appointment:book') && askToCancel(row),
    })

  return (
    <Box>
      <PageHeader title="Calls to make" />
      <Tabs
        value={tab}
        onChange={(event, next) => {
          setTab(next)
          setPage(1)
        }}
        variant="scrollable"
        allowScrollButtonsMobile
        sx={{ mb: 2.5 }}
      >
        {Object.entries(REMINDER_KINDS).map(([key, { label }]) => (
          <Tab key={key} value={key} label={counts[key] ? `${label} (${counts[key]})` : label} />
        ))}
        <Tab value="CALLS" label="Calls made" />
      </Tabs>
      {tab === 'CALLS' ? <CallsMade /> : <ToCall query={query} tab={tab} onPageChange={setPage} openCall={openCall} />}
      <FormDialogs {...dialogs} />
    </Box>
  )
}

export default RemindersPage
