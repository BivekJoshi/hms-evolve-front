import { useState } from 'react'
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import CheckInPayment from '../../components/billing/CheckInPayment.jsx'
import DoctorSelect from '../../components/booking/DoctorSelect.jsx'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import { APPOINTMENT_STATUS } from '../../constants/booking.js'
import { LAB_PROGRESS } from '../../constants/lab.js'
import { appointmentPath, ROUTES, visitPath } from '../../constants/routes.js'
import { useAppointmentAction, useAppointments, useFindTicket } from '../../hooks/useAppointments.js'
import { useAuth } from '../../hooks/useAuth.js'
import { formatMoney } from '../../utils/format.js'
import { formatTime, hospitalDay } from '../../utils/hospitalTime.js'

const ALL = 'ALL'

/** A handheld scanner types the code and presses Enter, so one text box serves both. */
function TicketLookup() {
  const [code, setCode] = useState('')
  const find = useFindTicket()
  const navigate = useNavigate()

  const handleSubmit = (event) => {
    event.preventDefault()
    if (code.trim()) find.mutate(code.trim(), { onSuccess: ({ appointment }) => navigate(appointmentPath(appointment.id)) })
  }

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start', flexWrap: 'wrap', mb: 3 }}>
      <TextField
        label="Scan or type a ticket code"
        value={code}
        onChange={(event) => {
          setCode(event.target.value)
          find.reset()
        }}
        error={find.isError}
        helperText={find.error?.message}
        autoComplete="off"
        sx={{ width: 300 }}
      />
      <Button type="submit" variant="outlined" size="large" loading={find.isPending} sx={{ minHeight: 56 }}>
        Open ticket
      </Button>
    </Box>
  )
}

/** The day's appointments. The filters live in the address, so Back returns to the same list. */
function AppointmentsPage() {
  const { can } = useAuth()
  const isDoctor = can('consultation:write')
  const seesVisits = can('vitals:record')
  const [searchParams, setSearchParams] = useSearchParams()
  const action = useAppointmentAction()
  const [paying, setPaying] = useState(null) // the appointment being paid for
  const [notice, setNotice] = useState('')

  const day = searchParams.get('day') ?? hospitalDay()
  const doctorId = Number(searchParams.get('doctor')) || ''
  // Doctors and nurses open this to see who is waiting; the desk, to see the whole day.
  const status = searchParams.get('status') ?? (seesVisits ? 'CHECKED_IN' : ALL)
  const page = Number(searchParams.get('page')) || 1

  const query = useAppointments(
    { day, page, ...(doctorId && { doctorId }), ...(status !== ALL && { status }) },
    { live: day === hospitalDay() },
  )
  const counts = query.data?.counts ?? {}
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0)

  const setFilter = (change) => {
    const next = { ...Object.fromEntries(searchParams), page: '1', ...change }
    setSearchParams(Object.fromEntries(Object.entries(next).filter(([, value]) => value !== '')), { replace: true })
  }

  const columns = [
    { label: 'Token', render: (row) => <Typography sx={{ fontWeight: 700, fontSize: '1.1rem' }}>{row.tokenNo ?? '—'}</Typography> },
    { label: 'Time', nowrap: true, render: (row) => (row.isWalkIn ? 'Walk-in' : formatTime(row.startsAt)) },
    {
      label: 'Patient',
      render: (row) => (
        <>
          <Typography sx={{ fontWeight: 600 }}>{row.patient.name}</Typography>
          <Typography variant="body2" color="text.secondary">
            {[`No. ${row.patient.patientNo}`, row.patient.phone].filter(Boolean).join(' · ')}
          </Typography>
        </>
      ),
    },
    { label: 'Doctor', render: (row) => row.doctor.name },
    {
      label: 'Status',
      render: (row) => (
        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
          <StatusChip status={row.status} meta={APPOINTMENT_STATUS} />
          {row.lab && <StatusChip status={row.lab} meta={LAB_PROGRESS} />}
        </Box>
      ),
    },
    {
      label: 'Fee',
      nowrap: true,
      render: (row) => {
        if (row.paidBill) return 'Paid'
        return row.paymentDue ? <Typography color="error">{formatMoney(row.amountDue)} due</Typography> : '—'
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
            {row.status === 'BOOKED' && day === hospitalDay() && can('appointment:check-in') && (
              <Button
                size="small"
                variant="contained"
                loading={busy}
                onClick={() => (row.paymentDue ? setPaying(row) : action.mutate({ id: row.id, action: 'check-in' }))}
              >
                {row.paymentDue ? 'Pay and check in' : 'Check in'}
              </Button>
            )}
            {seesVisits && (row.status === 'CHECKED_IN' || (isDoctor && row.status === 'COMPLETED')) && (
              <Button size="small" variant={row.status === 'CHECKED_IN' ? 'contained' : 'outlined'} component={RouterLink} to={visitPath(row.id)}>
                {!isDoctor ? 'Take readings' : row.status === 'CHECKED_IN' ? 'See patient' : 'Open visit'}
              </Button>
            )}
            {row.status === 'CHECKED_IN' && !seesVisits && !row.visitStarted && can('appointment:complete') && (
              <Button size="small" variant="contained" loading={busy} onClick={() => action.mutate({ id: row.id, action: 'complete' })}>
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
          can('appointment:book') && (
            <Button variant="contained" size="large" startIcon={<AddOutlined />} component={RouterLink} to={ROUTES.NEW_APPOINTMENT}>
              New appointment
            </Button>
          )
        }
      />

      {can('appointment:check-in') && <TicketLookup />}
      {action.isSuccess && <Alert severity="success" sx={{ mb: 2 }} onClose={action.reset}>{action.data.message}</Alert>}
      {action.isError && <Alert severity="error" sx={{ mb: 2 }} onClose={action.reset}>{action.error.message}</Alert>}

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

      <DataTable
        query={query}
        columns={columns}
        empty="No appointments here for this day."
        onPageChange={(next) => setFilter({ page: String(next) })}
        toolbar={
          <>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', p: 2 }}>
              <TextField
                type="date"
                label="Day"
                size="small"
                value={day}
                onChange={(event) => setFilter({ day: event.target.value })}
                slotProps={{ inputLabel: { shrink: true } }}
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
    </Box>
  )
}

export default AppointmentsPage
