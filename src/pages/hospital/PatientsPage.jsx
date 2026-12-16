import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import TextField from '@mui/material/TextField'
import AddOutlined from '@mui/icons-material/AddOutlined'
import PatientDialog from '../../components/booking/PatientDialog.jsx'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import { GENDER_LABELS } from '../../constants/booking.js'
import { patientPath, ROUTES } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { useRecords } from '../../hooks/useRecords.js'
import { ageFrom } from '../../utils/hospitalTime.js'

const DIED = { DIED: { label: 'Died', color: 'default' } }

/** The patients this person may open: for the desk all of them, for a doctor their own. */
function PatientsPage() {
  const { can } = useAuth()
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const [page, setPage] = useState(1)
  const [isAdding, setIsAdding] = useState(false)
  const [notice, setNotice] = useState('')
  const search = useDebouncedValue(text.trim())
  const isDesk = can('patient:manage')
  const query = useRecords({ page, ...(search && { search }) })

  const columns = [
    { label: 'No.', render: (row) => row.patientNo },
    {
      label: 'Name',
      render: (row) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Link component={RouterLink} to={patientPath(row.id)} sx={{ fontWeight: 600 }}>{row.name}</Link>
          {row.diedAt && <StatusChip status="DIED" meta={DIED} />}
        </Box>
      ),
    },
    { label: 'Age', render: (row) => ageFrom(row.dateOfBirth) ?? '—' },
    { label: 'Gender', render: (row) => GENDER_LABELS[row.gender] },
    { label: 'Phone', nowrap: true, render: (row) => row.phone ?? '—' },
    { label: 'Address', render: (row) => row.address ?? '—' },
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
  if (search) emptyText = 'No patient matches this search.'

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
        toolbar={
          <TextField
            label="Search"
            placeholder="Name, phone or patient number"
            size="small"
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              setPage(1)
            }}
            sx={{ m: 2, width: 320, maxWidth: 'calc(100% - 32px)' }}
          />
        }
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
