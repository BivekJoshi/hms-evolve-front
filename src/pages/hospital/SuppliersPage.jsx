import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { SUPPLIER_FIELDS } from '../../constants/purchasing.js'
import { supplierPath } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { useCreateSupplier, useSuppliers } from '../../hooks/usePurchasing.js'
import { formatMoney } from '../../utils/format.js'

const columns = [
  {
    label: 'Supplier',
    render: (row) => (
      <>
        <Typography sx={{ fontWeight: 600, color: row.isActive ? undefined : 'text.secondary' }}>{row.name}{!row.isActive && ' (turned off)'}</Typography>
        <Typography variant="body2" color="textSecondary">{[row.contact, row.phone].filter(Boolean).join(' · ')}</Typography>
      </>
    ),
  },
  { label: 'Address', render: (row) => row.address ?? '—' },
  {
    label: 'We owe',
    align: 'right',
    nowrap: true,
    render: (row) => {
      if (row.owed < 0) return <Typography color="textSecondary">{formatMoney(-row.owed)} paid in advance</Typography>
      return <Typography sx={{ fontWeight: row.owed ? 700 : 400 }}>{row.owed ? formatMoney(row.owed) : 'Nothing'}</Typography>
    },
  },
  {
    label: 'Actions',
    align: 'right',
    render: (row) => <Button size="small" variant="outlined" component={RouterLink} to={supplierPath(row.id)}>Open</Button>,
  },
]

/** Who the hospital buys medicines from, and what it owes each. */
function SuppliersPage() {
  const navigate = useNavigate()
  const { can } = useAuth()
  const [text, setText] = useState('')
  const [page, setPage] = useState(1)
  const [adding, setAdding] = useState(false)
  const search = useDebouncedValue(text.trim())
  const query = useSuppliers({ page, ...(search && { search }) })
  const create = useCreateSupplier()

  return (
    <Box>
      <PageHeader
        title="Suppliers"
        action={
          can('purchase:manage') && (
            <Button variant="contained" size="large" startIcon={<AddOutlined />} onClick={() => { create.reset(); setAdding(true) }}>
              Add supplier
            </Button>
          )
        }
      />
      <DataTable
        query={query}
        columns={columns}
        empty={search ? 'No supplier matches this search.' : 'No suppliers yet.'}
        onPageChange={setPage}
        toolbar={<TextField label="Search" size="small" value={text} onChange={(event) => { setText(event.target.value); setPage(1) }} sx={{ m: 2, width: 320, maxWidth: 'calc(100% - 32px)' }} />}
      />
      {adding && <FormDialog title="Add a supplier" fields={SUPPLIER_FIELDS} mutation={create} submitLabel="Add supplier" onClose={() => setAdding(false)} onSaved={({ supplier }) => navigate(supplierPath(supplier.id))} />}
    </Box>
  )
}

export default SuppliersPage
