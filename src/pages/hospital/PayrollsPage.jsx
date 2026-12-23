import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DataTable from '../../components/common/DataTable.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import { PAYROLL_STATUS, PERIOD_FIELDS } from '../../constants/hr.js'
import { payrollPath } from '../../constants/routes.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { usePayrolls, useStartPayroll } from '../../hooks/useHr.js'
import { formatMoney } from '../../utils/format.js'
import { dayInMonth, formatPeriod, hospitalDay, ownMonthOf } from '../../utils/hospitalTime.js'

const columns = [
  {
    label: 'Month',
    render: (row) => (
      <>
        <Link component={RouterLink} to={payrollPath(row.id)} sx={{ fontWeight: 600 }}>{formatPeriod(row.fromDay, row.toDay)}</Link>
        <Typography variant="body2" color="textSecondary">Payroll {row.runNo}, by {row.createdBy}</Typography>
      </>
    ),
  },
  { label: 'People', align: 'right', render: (row) => row.totals.people },
  { label: 'To be paid', align: 'right', nowrap: true, render: (row) => formatMoney(row.totals.net) },
  { label: 'Not paid yet', align: 'right', nowrap: true, render: (row) => (row.status === 'FINAL' ? (row.totals.unpaid > 0 ? <Typography color="error" sx={{ fontWeight: 600 }}>{formatMoney(row.totals.unpaid)}</Typography> : 'All paid') : '—') },
  { label: 'Status', render: (row) => <StatusChip status={row.status} meta={PAYROLL_STATUS} /> },
]

/** The payrolls, one for each month. */
function PayrollsPage() {
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const query = usePayrolls({ page })
  const dialogs = useFormDialog({ start: useStartPayroll() })

  const start = () => {
    const requestKey = newRequestKey()
    const today = hospitalDay()
    const { from, to } = ownMonthOf(today, dayInMonth(today) < 20 ? 1 : 0) // early in a month, the last one is paid
    dialogs.open('start', {
      title: 'New payroll',
      text: 'For one month, from any day to any day, so Nepali months work too. You can check everything before you finish it.',
      fields: PERIOD_FIELDS,
      initialValues: { fromDay: from, toDay: to },
      toPayload: (values) => ({ ...values, requestKey }),
      submitLabel: 'Work out',
      onSaved: ({ payroll }) => navigate(payrollPath(payroll.id)),
    })
  }

  return (
    <Box>
      <PageHeader title="Payroll" action={<Button variant="contained" size="large" startIcon={<AddOutlined />} onClick={start}>New payroll</Button>} />
      <DataTable query={query} columns={columns} empty="No payroll yet. Set salaries on the staff pages first." onPageChange={setPage} />
      <FormDialogs {...dialogs} />
    </Box>
  )
}

export default PayrollsPage
