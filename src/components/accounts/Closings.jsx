import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import DataTable from '../common/DataTable.jsx'
import FormDialogs from '../common/FormDialogs.jsx'
import PageLoader from '../common/PageLoader.jsx'
import Panel from '../common/Panel.jsx'
import { CLOSE_FIELDS, REASON_FIELDS } from '../../constants/accounts.js'
import { payrollPath } from '../../constants/routes.js'
import { useCloseBooks, useClosings, useReopenBooks } from '../../hooks/useAccounts.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { formatDateTime } from '../../utils/format.js'
import { formatDay, formatPeriod, hospitalDay, ownMonthOf } from '../../utils/hospitalTime.js'

/** Closing the months that are done, so that their figures can't move any more. */
function Closings() {
  const { can } = useAuth()
  const { data, isPending, error } = useClosings()
  const dialogs = useFormDialog({ close: useCloseBooks(), reopen: useReopenBooks() })

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>
  const { closedThrough, closings, draftPayrolls } = data

  const close = () =>
    dialogs.open('close', {
      title: 'Close the books',
      text: 'After this, no expense, payment or entry can be dated on or before this day. Check the statements and count the cash first.',
      fields: CLOSE_FIELDS,
      initialValues: { throughDay: ownMonthOf(hospitalDay(), 1).to },
      submitLabel: 'Close the books',
    })
  const reopen = (closing) =>
    dialogs.open('reopen', {
      title: 'Open these days again?',
      text: `Entries can then be dated up to ${formatDay(closing.throughDay)} again, and figures you have already reported may change. Close them again when you are done.`,
      fields: REASON_FIELDS,
      toPayload: (values) => ({ id: closing.id, ...values }),
      submitLabel: 'Open again',
    })

  const columns = [
    { label: 'Closed up to', nowrap: true, render: (row) => <Typography sx={{ fontWeight: 600 }}>{formatDay(row.throughDay)}</Typography> },
    { label: 'By', render: (row) => <>{row.closedBy}<Typography variant="body2" color="textSecondary">{formatDateTime(row.closedAt)}</Typography></> },
    { label: 'Note', render: (row) => row.note ?? '—' },
    {
      label: 'Now',
      render: (row) =>
        row.reopenedAt ? (
          <>
            Opened again by {row.reopenedBy}
            <Typography variant="body2" color="textSecondary">{formatDateTime(row.reopenedAt)}: {row.reopenReason}</Typography>
          </>
        ) : (
          'Closed'
        ),
    },
    ...(can('accounts:reopen')
      ? [{ label: 'Actions', align: 'right', render: (row) => !row.reopenedAt && row.throughDay === closedThrough && <Button size="small" variant="outlined" onClick={() => reopen(row)}>Open again</Button> }]
      : []),
  ]

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
      <Panel
        title={closedThrough ? `Closed up to ${formatDay(closedThrough)}` : 'Nothing is closed yet'}
        note="Close a month once its figures are right. Something that turns up later goes into the next month."
        action={<Button variant="contained" onClick={close}>Close the books</Button>}
      >
        {draftPayrolls.map((run) => (
          <Alert key={run.id} severity="warning" sx={{ mt: 1 }}>
            <Link component={RouterLink} to={payrollPath(run.id)} color="inherit">Payroll {run.runNo}</Link> for {formatPeriod(run.fromDay, run.toDay)} isn’t finished. Finish it before you close that month, or it counts in a later one.
          </Alert>
        ))}
      </Panel>
      <DataTable query={{ data: closings }} columns={columns} empty="No month has been closed." />
      <FormDialogs {...dialogs} />
    </Box>
  )
}

export default Closings
