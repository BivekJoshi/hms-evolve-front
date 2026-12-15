import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import PatientDialog from '../../components/booking/PatientDialog.jsx'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import { GENDER_LABELS } from '../../constants/booking.js'
import { depositPath, patientInsurancePath, ROUTES } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { usePatients } from '../../hooks/usePatients.js'
import { ageFrom } from '../../utils/hospitalTime.js'

function PatientsPage() {
  const { can } = useAuth()
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const [page, setPage] = useState(1)
  const [dialog, setDialog] = useState(null) // { patient } | null; patient undefined = new
  const [notice, setNotice] = useState('')
  const search = useDebouncedValue(text.trim())
  const query = usePatients({ page, ...(search && { search }) })

  const columns = [
    { label: 'No.', render: (row) => row.patientNo },
    { label: 'Name', render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography> },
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
          <Button size="small" variant="contained" onClick={() => navigate(ROUTES.NEW_APPOINTMENT, { state: { patient: row } })}>
            Book
          </Button>
          <Button size="small" variant="outlined" onClick={() => setDialog({ patient: row })}>
            Edit
          </Button>
          <Button size="small" color="inherit" component={RouterLink} to={patientInsurancePath(row.id)}>
            Insurance
          </Button>
          {can('deposit:view') && (
            <Button size="small" color="inherit" component={RouterLink} to={depositPath(row.id)}>
              Deposit
            </Button>
          )}
        </Box>
      ),
    },
  ]

  return (
    <Box>
      <PageHeader
        title="Patients"
        action={
          <Button variant="contained" size="large" startIcon={<AddOutlined />} onClick={() => setDialog({})}>
            Register patient
          </Button>
        }
      />
      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice('')}>{notice}</Alert>}
      <DataTable
        query={query}
        columns={columns}
        empty={search ? 'No patient matches this search.' : 'No patients registered yet.'}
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
      {dialog && (
        <PatientDialog
          patient={dialog.patient}
          onClose={() => setDialog(null)}
          onSaved={({ message, patient }) => {
            setDialog(null)
            setNotice(message ?? `${patient.name} is patient ${patient.patientNo}`)
          }}
        />
      )}
    </Box>
  )
}

export default PatientsPage
