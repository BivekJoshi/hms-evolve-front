import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DownloadOutlined from '@mui/icons-material/DownloadOutlined'
import PaymentDialog from '../../components/billing/PaymentDialog.jsx'
import DataTable from '../../components/common/DataTable.jsx'
import Figures from '../../components/common/Figures.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import { PAID_BY, PAYMENT_METHODS } from '../../constants/billing.js'
import { billPath } from '../../constants/routes.js'
import DateField from '../../form/DateField.jsx'
import { useBillsFile } from '../../hooks/useAccounts.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useBills, useCreateBill } from '../../hooks/useBilling.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { formatMoney, signedMoney } from '../../utils/format.js'
import { formatDay, formatTime, hospitalDay, monthOf } from '../../utils/hospitalTime.js'

/** What came in and went out that day by payment method: what should be in the till. */
function Takings({ takings }) {
  const methods = Object.keys(PAYMENT_METHODS).filter((method) => takings.collected[method] || takings.refunded[method])
  if (!methods.length) return null
  const deposits = [
    takings.depositsIn > 0 && `${formatMoney(takings.depositsIn)} paid in as deposits`,
    takings.depositsOut > 0 && `${formatMoney(takings.depositsOut)} of deposits given back`,
  ].filter(Boolean)
  const items = methods.map((method) => {
    const refunded = takings.refunded[method] ?? 0
    return {
      label: PAYMENT_METHODS[method],
      value: formatMoney((takings.collected[method] ?? 0) - refunded),
      note: refunded > 0 && `after ${formatMoney(refunded)} refunded`,
    }
  })
  return (
    <Box sx={{ mb: 2.5 }}>
      <Figures items={items} />
      {deposits.length > 0 && <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>This includes {deposits.join(' and ')}.</Typography>}
    </Box>
  )
}

/** Who took how much, for handing it over at the end of a shift. One person alone took all of it. */
function Takers({ takers }) {
  if (takers.length < 2) return null
  const methods = Object.keys(PAYMENT_METHODS).filter((method) => takers.some(({ amounts }) => amounts[method]))
  const columns = [
    { label: 'Taken by', render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography> },
    ...methods.map((method) => ({ label: PAYMENT_METHODS[method], align: 'right', nowrap: true, render: ({ amounts }) => (amounts[method] ? signedMoney(amounts[method]) : '—') })),
  ]
  return (
    <Box sx={{ mb: 2.5 }}>
      <DataTable query={{ data: takers }} columns={columns} />
    </Box>
  )
}

/** The bills of a month or any other days as a file, for the tax return or the auditor. */
function BillsFileButton({ day }) {
  const dialogs = useFormDialog({ file: useBillsFile() })
  const ask = () =>
    dialogs.open('file', {
      title: 'Download bills',
      text: 'Every bill and every refund on a line of its own, with a column for each tax.',
      fields: [
        { name: 'from', label: 'From', type: 'date', required: true },
        { name: 'to', label: 'To', type: 'date', required: true },
      ],
      initialValues: monthOf(day || hospitalDay()),
      submitLabel: 'Download',
    })
  return (
    <>
      <Button variant="outlined" startIcon={<DownloadOutlined />} onClick={ask} sx={{ ml: { sm: 'auto' }, height: 40 }}>
        Download for Excel
      </Button>
      <FormDialogs {...dialogs} />
    </>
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
      {query.data?.takers && <Takers takers={query.data.takers} />}
      <DataTable
        query={query}
        columns={columns}
        empty={search ? `No bill matches this search.${day ? ' To search every day, clear the day.' : ''}` : 'No bills on this day.'}
        onPageChange={setPage}
        toolbar={
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', p: 2 }}>
            <DateField
              label="Day"
              size="small"
              value={day}
              onChange={(next) => {
                setDay(next)
                setPage(1)
              }}
              helperText={day ? undefined : 'Showing every day'}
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
            {can('accounts:manage') && <BillsFileButton day={day} />}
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
