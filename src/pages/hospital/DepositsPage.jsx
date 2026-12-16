import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import DataTable from '../../components/common/DataTable.jsx'
import Figures from '../../components/common/Figures.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import { DEPOSIT_POTS } from '../../constants/billing.js'
import { depositPath } from '../../constants/routes.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { useDeposits } from '../../hooks/useDeposits.js'
import { formatMoney } from '../../utils/format.js'

const columns = [
  { label: 'No.', render: (row) => row.patientNo },
  { label: 'Patient', render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography> },
  { label: 'Phone', nowrap: true, render: (row) => row.phone ?? '—' },
  ...Object.entries(DEPOSIT_POTS).map(([pot, label]) => ({ label, align: 'right', nowrap: true, render: (row) => formatMoney(row.deposit[pot]) })),
  {
    label: 'Actions',
    align: 'right',
    render: (row) => (
      <Button size="small" variant="outlined" component={RouterLink} to={depositPath(row.id)}>
        Open
      </Button>
    ),
  },
]

/** Money patients have paid in advance. Searching finds any patient, to take a first deposit from. */
function DepositsPage() {
  const [text, setText] = useState('')
  const [page, setPage] = useState(1)
  const search = useDebouncedValue(text.trim())
  const query = useDeposits({ page, ...(search && { search }) })

  return (
    <Box>
      <PageHeader title="Deposits" description="Money patients paid in advance. It belongs to them until it pays a bill." />
      {query.data && (
        <Box sx={{ mb: 2.5 }}>
          <Figures items={Object.entries(DEPOSIT_POTS).map(([pot, label]) => ({ label, value: formatMoney(query.data.held[pot]) }))} />
        </Box>
      )}
      <DataTable
        query={query}
        columns={columns}
        empty={search ? 'No patient matches this search.' : 'No patient has a deposit. Search for a patient to take one.'}
        onPageChange={setPage}
        toolbar={
          <TextField
            label="Find any patient"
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
    </Box>
  )
}

export default DepositsPage
