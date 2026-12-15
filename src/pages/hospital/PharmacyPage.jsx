import { useState } from 'react'
import { Link as RouterLink, useSearchParams } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import { describeBed } from '../../constants/admission.js'
import { PRESCRIPTION_STATUS } from '../../constants/pharmacy.js'
import { prescriptionPath, ROUTES } from '../../constants/routes.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { usePrescriptions } from '../../hooks/usePharmacy.js'
import { formatDay, formatTime, hospitalDay } from '../../utils/hospitalTime.js'

const ALL = 'ALL'

const columns = [
  { label: 'Time', nowrap: true, render: (row) => (hospitalDay(row.finishedAt) === hospitalDay() ? formatTime(row.finishedAt) : formatDay(row.finishedAt)) },
  {
    label: 'Patient',
    render: (row) => (
      <>
        <Typography sx={{ fontWeight: 600 }}>{row.patient.name}</Typography>
        <Typography variant="body2" color="text.secondary">No. {row.patient.patientNo}</Typography>
        {row.stay && <Typography variant="body2">{describeBed(row.stay)}</Typography>}
      </>
    ),
  },
  { label: 'Doctor', render: (row) => row.doctor },
  { label: 'Medicines', render: (row) => row.medicineCount },
  { label: 'Status', render: (row) => <StatusChip status={row.status} meta={PRESCRIPTION_STATUS} /> },
  {
    label: 'Actions',
    align: 'right',
    render: (row) => (
      <Button size="small" variant={row.status === 'DONE' ? 'outlined' : 'contained'} component={RouterLink} to={prescriptionPath(row.id)}>
        Open
      </Button>
    ),
  },
]

/** The day's prescriptions as doctors finish them, or a patient's from any day. */
function PharmacyPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [text, setText] = useState('')
  const search = useDebouncedValue(text.trim())
  const day = searchParams.get('day') ?? hospitalDay()
  const status = searchParams.get('status') ?? 'WAITING'
  const page = Number(searchParams.get('page')) || 1

  const query = usePrescriptions(
    { page, ...(search ? { search } : { day }), ...(status !== ALL && { status }) },
    { live: !search && day === hospitalDay() },
  )
  const counts = query.data?.counts ?? {}
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0)
  const setFilter = (change) => setSearchParams({ day, status, page: '1', ...change }, { replace: true })

  return (
    <Box>
      <PageHeader
        title="Pharmacy"
        action={
          <Button variant="contained" size="large" component={RouterLink} to={ROUTES.PHARMACY_SALE}>
            Sell without a prescription
          </Button>
        }
      />
      <DataTable
        query={query}
        columns={columns}
        empty={search ? 'No prescription found for this patient.' : 'No prescriptions here for this day.'}
        onPageChange={(next) => setFilter({ page: String(next) })}
        toolbar={
          <>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', p: 2 }}>
              <TextField
                type="date"
                label="Day"
                size="small"
                value={day}
                onChange={(event) => setFilter({ day: event.target.value || hospitalDay() })}
                disabled={Boolean(search)}
                slotProps={{ inputLabel: { shrink: true } }}
              />
              <TextField
                label="Find a patient on any day"
                placeholder="Name, phone or patient number"
                size="small"
                value={text}
                onChange={(event) => {
                  setText(event.target.value)
                  if (page > 1) setFilter({ page: '1' })
                }}
                sx={{ width: 300 }}
              />
            </Box>
            <Tabs value={status} onChange={(event, next) => setFilter({ status: next })} variant="scrollable" allowScrollButtonsMobile sx={{ px: 1 }}>
              {Object.entries(PRESCRIPTION_STATUS).map(([key, { label }]) => (
                <Tab key={key} value={key} label={`${label} (${counts[key] ?? 0})`} />
              ))}
              <Tab value={ALL} label={`All (${total})`} />
            </Tabs>
          </>
        }
      />
    </Box>
  )
}

export default PharmacyPage
