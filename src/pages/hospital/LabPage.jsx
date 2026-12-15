import { useState } from 'react'
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import PatientPicker from '../../components/booking/PatientPicker.jsx'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import OrderTestsDialog from '../../components/lab/OrderTestsDialog.jsx'
import { describeBed } from '../../constants/admission.js'
import { LAB_STATUS } from '../../constants/lab.js'
import { labOrderPath } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { useCreateLabOrder, useLabOrders } from '../../hooks/useLab.js'
import { formatMoney } from '../../utils/format.js'
import { formatDay, formatTime, hospitalDay } from '../../utils/hospitalTime.js'

/** For someone who came only for tests: find or register them, choose the tests, then take the payment. */
function NewOrder({ onClose }) {
  const navigate = useNavigate()
  const create = useCreateLabOrder()
  const [patient, setPatient] = useState(null)

  return (
    <OrderTestsDialog
      title="Lab tests without a doctor"
      mutation={create}
      toRequest={(values) => ({ patientId: patient?.id, ...values })}
      canSubmit={Boolean(patient)}
      noteLabel="Who sent them, or a note for the lab"
      onClose={onClose}
      onSaved={({ order }) => navigate(labOrderPath(order.id))}
    >
      <PatientPicker value={patient} onChange={setPatient} />
    </OrderTestsDialog>
  )
}

function LabPage() {
  const { can } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [text, setText] = useState(searchParams.get('search') ?? '')
  const [ordering, setOrdering] = useState(false)
  const search = useDebouncedValue(text.trim())
  const worksHere = can('lab:work')
  const status = searchParams.get('status') ?? (worksHere ? 'WAITING' : 'UNPAID')
  const page = Number(searchParams.get('page')) || 1
  const query = useLabOrders({ page, status, ...(search && { search }) }, { live: status !== 'DONE' && status !== 'CANCELLED' })
  const counts = query.data?.counts ?? {}
  const setFilter = (change) => setSearchParams({ status, page: '1', ...(search && { search }), ...change }, { replace: true })

  const columns = [
    { label: 'Ordered', nowrap: true, render: (row) => (hospitalDay(row.createdAt) === hospitalDay() ? formatTime(row.createdAt) : formatDay(row.createdAt)) },
    {
      label: 'Patient',
      render: (row) => (
        <>
          <Typography sx={{ fontWeight: 600 }}>
            {row.patient.name} {row.isUrgent && <Chip size="small" color="error" label="Urgent" />}
          </Typography>
          <Typography variant="body2" color="text.secondary">No. {row.patient.patientNo}</Typography>
          {row.stay && <Typography variant="body2">{describeBed(row.stay)}</Typography>}
        </>
      ),
    },
    { label: 'Tests', render: (row) => (worksHere ? row.tests.map((test) => test.name).join(', ') : row.testCount) },
    { label: 'Ordered by', render: (row) => row.orderedBy },
    ...(worksHere ? [] : [{ label: 'To pay', nowrap: true, render: (row) => (row.amountDue ? formatMoney(row.amountDue) : '—') }]),
    { label: 'Status', render: (row) => <StatusChip status={row.status} meta={LAB_STATUS} /> },
    {
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <Button size="small" variant="contained" component={RouterLink} to={labOrderPath(row.id)}>
          Open
        </Button>
      ),
    },
  ]

  return (
    <Box>
      <PageHeader
        title="Laboratory"
        action={
          can('lab:order') && (
            <Button variant="contained" size="large" startIcon={<AddOutlined />} onClick={() => setOrdering(true)}>
              Tests without a doctor
            </Button>
          )
        }
      />
      <DataTable
        query={query}
        columns={columns}
        empty="No orders here."
        onPageChange={(next) => setFilter({ page: String(next) })}
        toolbar={
          <>
            <TextField
              label={worksHere ? 'Patient or sample number' : 'Search for a patient'}
              size="small"
              value={text}
              onChange={(event) => {
                setText(event.target.value)
                if (page > 1) setFilter({ page: '1' })
              }}
              sx={{ m: 2, width: 300, maxWidth: 'calc(100% - 32px)' }}
            />
            <Tabs value={status} onChange={(event, next) => setFilter({ status: next })} variant="scrollable" allowScrollButtonsMobile sx={{ px: 1 }}>
              {Object.entries(LAB_STATUS).map(([key, { label }]) => (
                <Tab key={key} value={key} label={`${label} (${counts[key] ?? 0})`} />
              ))}
            </Tabs>
          </>
        }
      />
      {ordering && <NewOrder onClose={() => setOrdering(false)} />}
    </Box>
  )
}

export default LabPage
