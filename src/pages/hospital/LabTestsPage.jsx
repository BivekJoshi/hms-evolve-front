import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import SetupList from '../../components/common/SetupList.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import LabTestDialog from '../../components/lab/LabTestDialog.jsx'
import { SETUP_STATUS } from '../../constants/billing.js'
import { SAMPLE_TYPES } from '../../constants/lab.js'
import { OUTSIDE_LAB_FIELDS } from '../../constants/labSafety.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { useLabTests, useSwitchLabTest } from '../../hooks/useLab.js'
import { useCreateOutsideLab, useOutsideLabs, useUpdateOutsideLab } from '../../hooks/useLabSafety.js'
import { formatMoney } from '../../utils/format.js'

/** Laboratories that do what this one can't. */
function OutsideLabs() {
  return (
    <Box sx={{ mt: 5 }}>
      <SetupList
        title="Other laboratories"
        description="Where you send samples for tests you can't do here."
        addLabel="Add laboratory"
        query={useOutsideLabs()}
        create={useCreateOutsideLab()}
        update={useUpdateOutsideLab()}
        toggle={useUpdateOutsideLab()}
        fields={OUTSIDE_LAB_FIELDS}
        columns={[
          { label: 'Laboratory', render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography> },
          { label: 'Phone', render: (row) => row.phone ?? '—' },
          { label: 'Address', wide: true, render: (row) => row.address ?? '—' },
        ]}
        empty="None yet."
      />
    </Box>
  )
}

/** The tests the lab does, with prices and normal ranges. */
function LabTestsPage() {
  const [text, setText] = useState('')
  const [page, setPage] = useState(1)
  const [dialog, setDialog] = useState(null) // { test } | null; test undefined = new
  const [notice, setNotice] = useState('')
  const search = useDebouncedValue(text.trim())
  const query = useLabTests({ page, ...(search && { search }) })
  const toggle = useSwitchLabTest()

  const columns = [
    { label: 'Test', render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography> },
    { label: 'Sample', render: (row) => SAMPLE_TYPES[row.sample] },
    { label: 'Measures', render: (row) => row.parts.map((part) => part.name).join(', ') },
    { label: 'Price before tax', nowrap: true, render: (row) => formatMoney(row.price) },
    { label: 'Status', render: (row) => <StatusChip status={String(row.isActive)} meta={SETUP_STATUS} /> },
    {
      label: 'Actions',
      align: 'right',
      nowrap: true,
      render: (row) => (
        <Box sx={{ display: 'inline-flex', gap: 1 }}>
          <Button size="small" variant="outlined" onClick={() => setDialog({ test: row })}>Edit</Button>
          <Button size="small" color="inherit" loading={toggle.isPending && toggle.variables?.id === row.id} onClick={() => toggle.mutate({ id: row.id, isActive: !row.isActive })}>
            {row.isActive ? 'Turn off' : 'Turn on'}
          </Button>
        </Box>
      ),
    },
  ]

  return (
    <Box>
      <PageHeader
        title="Lab tests"
        description="What the lab can do, what it costs, and what is normal."
        action={
          <Button variant="contained" size="large" startIcon={<AddOutlined />} onClick={() => setDialog({})}>
            Add test
          </Button>
        }
      />
      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice('')}>{notice}</Alert>}
      {toggle.isError && <Alert severity="error" sx={{ mb: 2 }} onClose={toggle.reset}>{toggle.error.message}</Alert>}
      <DataTable
        query={query}
        columns={columns}
        empty={search ? 'No test matches this search.' : 'No tests yet.'}
        onPageChange={setPage}
        toolbar={
          <TextField
            label="Search"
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
      <OutsideLabs />
      {dialog && (
        <LabTestDialog
          test={dialog.test}
          onClose={() => setDialog(null)}
          onSaved={({ message }) => {
            setDialog(null)
            setNotice(message)
          }}
        />
      )}
    </Box>
  )
}

export default LabTestsPage
