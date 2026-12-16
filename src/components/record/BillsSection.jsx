import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import Section from './Section.jsx'
import PaymentDialog from '../billing/PaymentDialog.jsx'
import DataTable from '../common/DataTable.jsx'
import { PAID_BY } from '../../constants/billing.js'
import { billPath, imagingOrderPath, labOrderPath } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useCreateBill } from '../../hooks/useBilling.js'
import { useSection } from '../../hooks/useRecords.js'
import { formatMoney } from '../../utils/format.js'
import { formatPastDay } from '../../utils/hospitalTime.js'

/** What is ordered and not paid for yet: the page its payment is taken on, and what it is. */
const DUE = {
  LAB: { path: labOrderPath, say: (count) => (count === 1 ? 'A lab test' : `${count} lab tests`) },
  IMAGING: { path: imagingOrderPath, say: (count) => (count === 1 ? 'An X-ray or scan' : `${count} X-rays and scans`) },
}

const COLUMNS = [
  { label: 'Bill', nowrap: true, render: (row) => <Link component={RouterLink} to={billPath(row.id)} sx={{ fontWeight: 600 }}>{row.billNo}</Link> },
  { label: 'Day', nowrap: true, render: (row) => formatPastDay(row.createdAt) },
  { label: 'For', render: (row) => [...new Set(row.lines.map((line) => line.description))].join(', ') },
  { label: 'Paid by', nowrap: true, render: (row) => (row.fromDeposit > 0 && row.method !== 'DEPOSIT' ? `Deposit and ${PAID_BY[row.method].toLowerCase()}` : PAID_BY[row.method]) },
  { label: 'Taken by', render: (row) => row.createdBy },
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
]

/** The patient's bills, and what they still have to pay. */
function BillsSection({ record }) {
  const { patient } = record
  const { can } = useAuth()
  const navigate = useNavigate()
  const query = useSection(patient.id, 'bills')
  const create = useCreateBill()
  const [isPaying, setIsPaying] = useState(false)

  return (
    <Section query={query}>
      {({ rows, total, due }) => (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
            <Typography color="textSecondary">{due.length ? `${formatMoney(due.reduce((sum, item) => sum + item.amount, 0))} still to pay.` : 'Nothing is waiting to be paid.'}</Typography>
            {can('bill:create') && (
              <Button
                variant="contained"
                sx={{ flexShrink: 0 }}
                onClick={() => {
                  create.reset()
                  setIsPaying(true)
                }}
              >
                New bill
              </Button>
            )}
          </Box>
          {due.map((item) => (
            <Alert key={`${item.kind}-${item.id}`} severity="warning" action={<Button component={RouterLink} to={DUE[item.kind].path(item.id)} color="inherit" size="small" sx={{ whiteSpace: 'nowrap' }}>{can('bill:create') ? 'Take payment' : 'Open'}</Button>}>
              <strong>{DUE[item.kind].say(item.count)}, {formatMoney(item.amount)}</strong>, ordered {formatPastDay(item.createdAt)} and not paid yet.
            </Alert>
          ))}
          <DataTable query={{ data: rows }} columns={COLUMNS} empty="No bills yet." />
          {total > rows.length && <Typography variant="body2" color="textSecondary">Showing the latest {rows.length} of {total}.</Typography>}
          {isPaying && (
            <PaymentDialog
              patientId={patient.id}
              patientName={patient.name}
              mutation={create}
              toRequest={(payment) => ({ patientId: patient.id, ...payment })}
              submitLabel="Take payment"
              onClose={() => setIsPaying(false)}
              onSaved={({ bill }) => navigate(billPath(bill.id))}
            />
          )}
        </Box>
      )}
    </Section>
  )
}

export default BillsSection
