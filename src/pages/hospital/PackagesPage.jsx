import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import PackageDialog from '../../components/package/PackageDialog.jsx'
import { SETUP_STATUS } from '../../constants/billing.js'
import { usePackages, useSavePackage } from '../../hooks/usePackages.js'
import { formatMoney } from '../../utils/format.js'
import { hospitalDay, ownMonthOf } from '../../utils/hospitalTime.js'

const sayPart = ({ name, quantity }) => (quantity > 1 ? `${name} × ${quantity}` : name)

/** What the hospital sells as one check-up: what is in it, its price, and what the patient saves by it. */
function PackagesPage() {
  const [dialog, setDialog] = useState(null) // { item } | null; item undefined = new
  const [notice, setNotice] = useState('')
  const { from, to } = ownMonthOf(hospitalDay()) // of the calendar this person reads
  const query = usePackages({ from, to })
  const toggle = useSavePackage()

  const columns = [
    {
      label: 'Package',
      render: (row) => (
        <>
          <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography>
          {row.note && <Typography variant="body2" color="textSecondary">{row.note}</Typography>}
        </>
      ),
    },
    { label: 'In it', wide: true, render: (row) => row.parts.map(sayPart).join(', ') },
    { label: 'Singly', align: 'right', nowrap: true, render: (row) => formatMoney(row.partsTotal) },
    { label: 'Price before tax', align: 'right', nowrap: true, render: (row) => <Typography sx={{ fontWeight: 600 }}>{formatMoney(row.price)}</Typography> },
    { label: 'Patient saves', align: 'right', nowrap: true, render: (row) => (row.saves > 0 ? formatMoney(row.saves) : '—') },
    { label: 'Sold this month', align: 'right', render: (row) => row.sold },
    {
      label: 'Status',
      render: (row) => (
        <>
          <StatusChip status={String(row.isActive)} meta={SETUP_STATUS} />
          {row.isActive && row.notInUse.length > 0 && <Typography variant="body2" color="error" sx={{ mt: 0.5 }}>Can't be sold: {row.notInUse.join(', ')} no longer in use. Edit the package.</Typography>}
        </>
      ),
    },
    {
      label: 'Actions',
      align: 'right',
      nowrap: true,
      render: (row) => (
        <Box sx={{ display: 'inline-flex', gap: 1 }}>
          <Button size="small" variant="outlined" onClick={() => setDialog({ item: row })}>Edit</Button>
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
        title="Check-up packages"
        description="Tests, examinations and services sold together at one price, such as a whole body check-up."
        action={<Button variant="contained" size="large" startIcon={<AddOutlined />} onClick={() => setDialog({})}>Add package</Button>}
      />
      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice('')}>{notice}</Alert>}
      {toggle.isError && <Alert severity="error" sx={{ mb: 2 }} onClose={toggle.reset}>{toggle.error.message}</Alert>}
      <DataTable query={query} columns={columns} empty="No packages yet." />
      {dialog && (
        <PackageDialog
          item={dialog.item}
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

export default PackagesPage
