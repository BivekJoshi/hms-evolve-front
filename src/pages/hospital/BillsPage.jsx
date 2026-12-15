import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import PaymentDialog from '../../components/billing/PaymentDialog.jsx'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import { PAID_BY, PAYMENT_METHODS } from '../../constants/billing.js'
import { billPath } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useBills, useCreateBill } from '../../hooks/useBilling.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'
import { formatDay, formatTime, hospitalDay } from '../../utils/hospitalTime.js'

/** What came in and went out that day by payment method: what should be in the till. */
function Takings({ takings }) {
  const methods = Object.keys(PAYMENT_METHODS).filter((method) => takings.collected[method] || takings.refunded[method])
  if (!methods.length) return null
  const deposits = [
    takings.depositsIn > 0 && `${formatMoney(takings.depositsIn)} paid in as deposits`,
    takings.depositsOut > 0 && `${formatMoney(takings.depositsOut)} of deposits given back`,
  ].filter(Boolean)
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 3 }}>
      {methods.map((method) => {
        const refunded = takings.refunded[method] ?? 0
        return (
          <Paper key={method} variant="outlined" sx={{ px: 2.5, py: 2, borderColor: tokens.line, borderRadius: 3, minWidth: 180 }}>
            <Typography variant="body2" color="text.secondary">{PAYMENT_METHODS[method]}</Typography>
            <Typography sx={{ fontWeight: 700, fontSize: '1.3rem' }}>{formatMoney((takings.collected[method] ?? 0) - refunded)}</Typography>
            {refunded > 0 && <Typography variant="body2" color="text.secondary">after {formatMoney(refunded)} refunded</Typography>}
          </Paper>
        )
      })}
      {deposits.length > 0 && <Typography variant="body2" color="text.secondary" sx={{ flexBasis: '100%' }}>This includes {deposits.join(' and ')}.</Typography>}
    </Box>
  )
}

function BillsPage() {
  const { can } = useAuth()
  const navigate = useNavigate()
  const [day, setDay] = useState(hospitalDay)
  const [text, setText] = useState('')
  const [page, setPage] = useState(1)
  const [creating, setCreating] = useState(false)
  const search = useDebouncedValue(text.trim())
  const query = useBills({ page, ...(day && { day }), ...(search && { search }) })
  const create = useCreateBill()

  const columns = [
    { label: 'Bill', render: (row) => <Typography sx={{ fontWeight: 700 }}>{row.billNo}</Typography> },
    { label: 'Time', nowrap: true, render: (row) => (day ? formatTime(row.createdAt) : formatDay(row.createdAt)) },
    { label: 'Patient', render: (row) => row.patient?.name ?? row.customerName ?? 'Counter sale' },
    { label: 'For', render: (row) => [...new Set(row.lines.map((line) => line.description))].join(', ') },
    { label: 'Paid by', nowrap: true, render: (row) => (row.fromDeposit > 0 && row.method !== 'DEPOSIT' ? `Deposit and ${PAID_BY[row.method].toLowerCase()}` : PAID_BY[row.method]) },
    {
      label: 'Total',
      align: 'right',
      nowrap: true,
      render: (row) => (
        <>
          <Typography sx={{ fontWeight: 600, textDecoration: row.refund ? 'line-through' : 'none' }}>{formatMoney(row.total)}</Typography>
          {row.refund && <Typography variant="body2" color="error">Refunded</Typography>}
        </>
      ),
    },
    {
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <Button size="small" variant="outlined" component={RouterLink} to={billPath(row.id)}>
          Open
        </Button>
      ),
    },
  ]

  return (
    <Box>
      <PageHeader
        title="Bills"
        action={
          can('bill:create') && (
            <Button
              variant="contained"
              size="large"
              startIcon={<AddOutlined />}
              onClick={() => {
                create.reset()
                setCreating(true)
              }}
            >
              New bill
            </Button>
          )
        }
      />
      {query.data?.takings && <Takings takings={query.data.takings} />}
      <DataTable
        query={query}
        columns={columns}
        empty={search ? 'No bill matches this search.' : 'No bills on this day.'}
        onPageChange={setPage}
        toolbar={
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', p: 2 }}>
            <TextField
              type="date"
              label="Day"
              size="small"
              value={day}
              onChange={(event) => {
                setDay(event.target.value)
                setPage(1)
              }}
              helperText={day ? undefined : 'Showing every day'}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              label="Search"
              placeholder="Bill number or patient"
              size="small"
              value={text}
              onChange={(event) => {
                setText(event.target.value)
                setPage(1)
              }}
              sx={{ width: 260 }}
            />
          </Box>
        }
      />
      {creating && (
        <PaymentDialog
          mutation={create}
          toRequest={(payment, patient) => ({ ...payment, patientId: patient?.id })}
          submitLabel="Take payment"
          onClose={() => setCreating(false)}
          onSaved={({ bill }) => navigate(billPath(bill.id))}
        />
      )}
    </Box>
  )
}

export default BillsPage
