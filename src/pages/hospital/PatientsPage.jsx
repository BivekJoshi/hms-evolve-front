import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import PatientDialog from '../../components/booking/PatientDialog.jsx'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import PatientFilters from '../../components/record/PatientFilters.jsx'
import { GENDER_LABELS } from '../../constants/booking.js'
import { patientPath, ROUTES } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { usePatientFilters } from '../../hooks/usePatientFilters.js'
import { useRecords } from '../../hooks/useRecords.js'
import { describeAge, formatPastDay } from '../../utils/hospitalTime.js'

const DIED = { DIED: { label: 'Died', color: 'default' } }

/** When they were last here, and below it where and with whom. */
function LastSeen({ lastSeen }) {
  if (!lastSeen) return '—'
  return (
    <>
      <Typography noWrap sx={{ fontWeight: lastSeen.isHere ? 600 : undefined }}>{lastSeen.isHere ? 'In a bed now' : formatPastDay(lastSeen.at)}</Typography>
      <Typography variant="body2" color="textSecondary">{[lastSeen.department, lastSeen.doctor].filter(Boolean).join(' · ')}</Typography>
    </>
  )
}

/** The patients this person may open: for the desk all of them, for a doctor their own. */
function PatientsPage() {
  const { can } = useAuth()
  const navigate = useNavigate()
  const { filters, change, clear, setPage, params } = usePatientFilters()
  const [isAdding, setIsAdding] = useState(false)
  const [notice, setNotice] = useState('')
  const isDesk = can('patient:manage')
  const query = useRecords(params)

  const columns = [
    {
      label: 'No.',
      render: (row) => (
        <>
          {row.patientNo}
          {row.oldNumber && <Typography variant="body2" color="textSecondary">Old {row.oldNumber}</Typography>}
        </>
      ),
    },
    {
      label: 'Name',
      render: (row) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Link component={RouterLink} to={patientPath(row.id)} sx={{ fontWeight: 600 }}>{row.name}</Link>
          {row.diedAt && <StatusChip status="DIED" meta={DIED} />}
        </Box>
      ),
    },
    { label: 'Age', nowrap: true, render: (row) => describeAge(row) ?? '—' },
    { label: 'Gender', render: (row) => GENDER_LABELS[row.gender] },
    { label: 'Phone', nowrap: true, render: (row) => row.phone ?? '—' },
    { label: 'Address', wide: true, render: (row) => row.address ?? '—' },
    { label: 'Last seen', render: (row) => <LastSeen lastSeen={row.lastSeen} /> },
    {
      label: 'Actions',
      align: 'right',
      nowrap: true,
      render: (row) => (
        <Box sx={{ display: 'inline-flex', gap: 1 }}>
          {isDesk && !row.diedAt && (
            <Button size="small" variant="contained" onClick={() => navigate(ROUTES.NEW_APPOINTMENT, { state: { patient: row } })}>
              Book
            </Button>
          )}
          <Button size="small" variant="outlined" component={RouterLink} to={patientPath(row.id)}>
            Open
          </Button>
        </Box>
      ),
    },
  ]

  let emptyText = isDesk ? 'No patients registered yet.' : 'Patients appear here once they have an appointment or a bed.'
  if (Object.keys(params).length > 1) emptyText = 'No patient matches. Take off a filter to see more.' // more than the page number

  return (
    <Box>
      <PageHeader
        title="Patients"
        action={
          isDesk && (
            <Button variant="contained" size="large" startIcon={<AddOutlined />} onClick={() => setIsAdding(true)}>
              Register patient
            </Button>
          )
        }
      />
      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice('')}>{notice}</Alert>}
      <DataTable
        query={query}
        columns={columns}
        empty={emptyText}
        onPageChange={setPage}
        toolbar={<PatientFilters filters={filters} change={change} clear={clear} total={query.data?.total} />}
      />
      {isAdding && (
        <PatientDialog
          onClose={() => setIsAdding(false)}
          onSaved={({ patient }) => {
            setIsAdding(false)
            setNotice(`${patient.name} is patient ${patient.patientNo}`)
          }}
        />
      )}
    </Box>
  )
}

export default PatientsPage
