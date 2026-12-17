import { useState } from 'react'
import { Link as RouterLink, useSearchParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import CampaignOutlined from '@mui/icons-material/CampaignOutlined'
import QrCodeScannerOutlined from '@mui/icons-material/QrCodeScannerOutlined'
import CheckInPayment from '../../components/billing/CheckInPayment.jsx'
import AppointmentStatus from '../../components/booking/AppointmentStatus.jsx'
import DoctorSelect from '../../components/booking/DoctorSelect.jsx'
import Refusal from '../../components/booking/Refusal.jsx'
import DataTable from '../../components/common/DataTable.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import { ANYWAY, APPOINTMENT_STATUS } from '../../constants/booking.js'
import { IMAGING_PROGRESS } from '../../constants/imaging.js'
import { LAB_PROGRESS } from '../../constants/lab.js'
import { appointmentPath, ROUTES, visitPath } from '../../constants/routes.js'
import { canCheckIn } from '../../helper/booking.js'
import { appointmentAddress } from '../../helper/patient.js'
import { useAppointmentAction, useAppointments, useCallNext } from '../../hooks/useAppointments.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { formatMoney } from '../../utils/format.js'
import { formatDay, formatTime, hospitalDay, moveDay } from '../../utils/hospitalTime.js'

const ALL = 'ALL'

/** Visits of the last 30 days that nobody has ended, for those who can: each number opens them. */
function LeftOpen({ leftOpen, onShow }) {
  const { can } = useAuth()
  const { BOOKED: booked, CHECKED_IN: waiting } = leftOpen
  const show = { booked: booked > 0 && can('appointment:book'), waiting: waiting > 0 && can('appointment:complete') }
  if (!show.booked && !show.waiting) return null
  return (
    <Alert severity="info" sx={{ mb: 2 }}>
      Nobody has written down how some visits of the last 30 days ended.
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
        {show.booked && <Button size="small" variant="outlined" color="inherit" onClick={() => onShow('BOOKED')}>{booked} still booked</Button>}
        {show.waiting && <Button size="small" variant="outlined" color="inherit" onClick={() => onShow('CHECKED_IN')}>{waiting} still waiting</Button>}
      </Box>
    </Alert>
  )
}

/** The appointments of a day, or of several. The filters live in the address, so Back returns to the same list. */
function AppointmentsPage() {
  const { can } = useAuth()
  const isDoctor = can('consultation:write')
  const seesVisits = can('vitals:record')
  const [searchParams, setSearchParams] = useSearchParams()
  const action = useAppointmentAction()
  const next = useCallNext()
  const [paying, setPaying] = useState(null) // the appointment being paid for
  const [notice, setNotice] = useState('')
  const { open, ...dialogs } = useFormDialog({ complete: useAppointmentAction() })

  const today = hospitalDay()
  const day = searchParams.get('day') ?? today
  const toDay = searchParams.get('toDay') ?? '' // only with several days
  const isToday = day === today && !toDay
  const typed = searchParams.get('search') ?? ''
  const search = useDebouncedValue(typed.trim())
  const doctorId = Number(searchParams.get('doctor')) || ''
  // Doctors and nurses open this to see who is waiting; the desk, to see the whole day.
  const status = searchParams.get('status') ?? (seesVisits ? 'CHECKED_IN' : ALL)
  const page = Number(searchParams.get('page')) || 1

  const query = useAppointments(
    { day, page, ...(toDay && { toDay }), ...(doctorId && { doctorId }), ...(status !== ALL && { status }), ...(search && { search }) },
    { live: isToday },
  )
  const counts = query.data?.counts ?? {}
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0)

  const setFilter = (change) => {
    const values = { ...Object.fromEntries(searchParams), page: '1', ...change }
    setSearchParams(Object.fromEntries(Object.entries(values).filter(([, value]) => value !== '')), { replace: true })
  }

  // A doctor calls their own patients; the desk, those of the doctor chosen above the list.
  const canCall = can('appointment:complete')
  const callsNext = canCall && isToday && (isDoctor || doctorId) && counts.CHECKED_IN > 0

  const askToComplete = (row) =>
    open('complete', {
      title: 'Complete this visit?',
      text: `${row.patient.name} leaves the queue of ${row.doctor.name}. This can't be undone.`,
      fields: [],
      toPayload: () => ({ id: row.id, action: 'complete' }),
      submitLabel: 'Complete visit',
    })

  const columns = [
    { label: 'Token', render: (row) => <Typography sx={{ fontWeight: 700 }}>{row.tokenNo ?? '—'}</Typography> },
    {
      label: 'Time',
      nowrap: true,
      render: (row) => (
        <>
          {toDay && <Typography variant="body2" color="textSecondary">{formatDay(row.startsAt)}</Typography>}
          {row.isWalkIn ? 'Walk-in' : formatTime(row.startsAt)}
        </>
      ),
    },
    {
      label: 'Patient',
      render: (row) => (
        <>
          <Link component={RouterLink} to={appointmentAddress(can, row)} sx={{ fontWeight: 600 }}>{row.patient.name}</Link>
          <Typography variant="body2" color="textSecondary">
            {[`No. ${row.patient.patientNo}`, row.patient.phone].filter(Boolean).join(' · ')}
          </Typography>
        </>
      ),
    },
    { label: 'Doctor', render: (row) => row.doctor.name },
    {
      label: 'Status',
      render: (row) => (
        <AppointmentStatus appointment={row}>
          {row.status === 'CHECKED_IN' && row.calledAt && <Typography variant="body2" color="textSecondary" sx={{ alignSelf: 'center' }}>Called {formatTime(row.calledAt)}</Typography>}
          {row.lab && <StatusChip status={row.lab} meta={LAB_PROGRESS} />}
          {row.imaging && <StatusChip status={row.imaging} meta={IMAGING_PROGRESS} />}
        </AppointmentStatus>
      ),
    },
    {
      label: 'Fee',
      nowrap: true,
      render: (row) => {
        if (row.paidBill) return 'Paid'
        return row.paymentDue && row.status === 'BOOKED' ? <Typography color="error">{formatMoney(row.amountDue)} due</Typography> : '—'
      },
    },
    {
      label: 'Actions',
      align: 'right',
      nowrap: true,
      render: (row) => {
        const busy = action.isPending && action.variables?.id === row.id
        return (
          <Box sx={{ display: 'inline-flex', gap: 1 }}>
            {canCheckIn(row) && can('appointment:check-in') && (
              <Button
                size="small"
                variant="contained"
                loading={busy}
                onClick={() => (row.paymentDue ? setPaying(row) : action.mutate({ id: row.id, action: 'check-in' }))}
              >
                {row.paymentDue ? 'Pay and check in' : 'Check in'}
              </Button>
            )}
            {row.status === 'BOOKED' && hospitalDay(row.startsAt) < today && can('appointment:book') && (
              <Button size="small" variant="contained" loading={busy} onClick={() => action.mutate({ id: row.id, action: 'no-show' })}>
                Didn't come
              </Button>
            )}
            {row.status === 'CHECKED_IN' && canCall && isToday && !row.patient.diedAt && (
              <Button size="small" variant="outlined" loading={busy && action.variables.action === 'call'} onClick={() => action.mutate({ id: row.id, action: 'call' })}>
                {row.calledAt ? 'Call again' : 'Call'}
              </Button>
            )}
            {seesVisits && (row.status === 'CHECKED_IN' || (isDoctor && row.status === 'COMPLETED')) && (
              <Button size="small" variant={row.status === 'CHECKED_IN' ? 'contained' : 'outlined'} component={RouterLink} to={visitPath(row.id)}>
                {!isDoctor ? 'Take readings' : row.status === 'CHECKED_IN' ? 'See patient' : 'Open visit'}
              </Button>
            )}
            {row.status === 'CHECKED_IN' && !seesVisits && !row.visitStarted && can('appointment:complete') && (
              <Button size="small" variant="contained" onClick={() => askToComplete(row)}>
                Complete
              </Button>
            )}
            <Button size="small" variant="outlined" component={RouterLink} to={appointmentPath(row.id)}>
              {seesVisits ? 'Ticket' : 'Open'}
            </Button>
          </Box>
        )
      },
    },
  ]

  return (
    <Box>
      <PageHeader
        title="Appointments"
        action={
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
            {can('appointment:check-in') && (
              <Button variant="outlined" size="large" startIcon={<QrCodeScannerOutlined />} component={RouterLink} to={ROUTES.CHECK_IN}>
                Check in by ticket
              </Button>
            )}
            {callsNext && (
              <Button variant={isDoctor ? 'contained' : 'outlined'} size="large" startIcon={<CampaignOutlined />} loading={next.isPending} onClick={() => next.mutate(isDoctor ? {} : { doctorId })}>
                Call next
              </Button>
            )}
            {can('appointment:book') && (
              <Button variant="contained" size="large" startIcon={<AddOutlined />} component={RouterLink} to={ROUTES.NEW_APPOINTMENT}>
                New appointment
              </Button>
            )}
          </Box>
        }
      />

      {action.isSuccess && <Alert severity="success" sx={{ mb: 2 }} onClose={action.reset}>{action.data.message}</Alert>}
      <Refusal mutation={action} labels={ANYWAY.CHECK_IN} onAnyway={(anyway) => action.mutate({ ...action.variables, anyway })} sx={{ mb: 2 }} />

      {next.isSuccess && <Alert severity="success" sx={{ mb: 2 }} onClose={next.reset}>{next.data.message}</Alert>}
      {next.isError && <Alert severity="error" sx={{ mb: 2 }} onClose={next.reset}>{next.error.message}</Alert>}

      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice('')}>{notice}</Alert>}
      {paying && (
        <CheckInPayment
          appointment={paying}
          onClose={() => setPaying(null)}
          onSaved={({ message }) => {
            setPaying(null)
            setNotice(message)
          }}
        />
      )}

      {isToday && <LeftOpen leftOpen={query.data?.leftOpen ?? {}} onShow={(next) => setFilter({ day: moveDay(today, -30), toDay: moveDay(today, -1), status: next })} />}
      <DataTable
        query={query}
        columns={columns}
        empty={search ? 'Nobody with this name or number here. To look further ahead, choose a later day under Until.' : `No appointments here ${toDay ? 'on these days' : 'for this day'}.`}
        onPageChange={(next) => setFilter({ page: String(next) })}
        toolbar={
          <>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', p: 2 }}>
              <TextField
                type="date"
                label="Day"
                size="small"
                value={day}
                onChange={(event) => setFilter({ day: event.target.value, ...(toDay <= event.target.value && { toDay: '' }) })}
                slotProps={{ inputLabel: { shrink: true } }}
              />
              <TextField
                type="date"
                label="Until (optional)"
                size="small"
                value={toDay}
                onChange={(event) => setFilter({ day, toDay: event.target.value > day ? event.target.value : '' })}
                slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: day } }}
              />
              <TextField
                type="search"
                label="Find a patient"
                placeholder="Name, phone or number"
                size="small"
                value={typed}
                onChange={(event) => setFilter({ search: event.target.value })}
                slotProps={{ inputLabel: { shrink: true } }}
                sx={{ flex: '0 1 240px' }}
              />
              {can('doctor:view') && (
                <DoctorSelect
                  value={doctorId}
                  onChange={(id) => setFilter({ doctor: String(id) })}
                  emptyLabel="All doctors"
                  size="small"
                  sx={{ minWidth: 220 }}
                />
              )}
            </Box>
            <Tabs value={status} onChange={(event, next) => setFilter({ status: next })} variant="scrollable" allowScrollButtonsMobile sx={{ px: 1 }}>
              <Tab value={ALL} label={`All (${total})`} />
              {Object.entries(APPOINTMENT_STATUS).map(([key, { label }]) => (
                <Tab key={key} value={key} label={`${label} (${counts[key] ?? 0})`} />
              ))}
            </Tabs>
          </>
        }
      />
      <FormDialogs {...dialogs} />
    </Box>
  )
}

export default AppointmentsPage
