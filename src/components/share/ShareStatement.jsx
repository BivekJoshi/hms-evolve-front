import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import Columns from '../common/Columns.jsx'
import DataTable from '../common/DataTable.jsx'
import Figures from '../common/Figures.jsx'
import Panel from '../common/Panel.jsx'
import ShareSheet from './ShareSheet.jsx'
import { billPath, mySharePath, payrollPath } from '../../constants/routes.js'
import { SHARE_KINDS, sayTerms } from '../../constants/share.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney, signedMoney } from '../../utils/format.js'
import { formatDay, formatPastDay } from '../../utils/hospitalTime.js'

const red = (amount) => (amount < 0 ? 'error.main' : undefined)

/** "NPR 1,000 − NPR 100 discount = NPR 900" and "40% of NPR 900" */
function HowMuch({ line }) {
  const basis = formatMoney(Math.abs(line.basis))
  return (
    <>
      {line.discount !== 0 && <Typography variant="body2">{formatMoney(Math.abs(line.amount))} − {formatMoney(Math.abs(line.discount))} discount = {basis}</Typography>}
      <Typography variant="body2">{line.percent}% of {basis}</Typography>
    </>
  )
}

function Work({ line }) {
  const kind = SHARE_KINDS[line.kind].one
  return (
    <>
      <Typography sx={{ fontWeight: 600, color: red(line.share) }}>{line.isRefund ? `Refund: ${kind.toLowerCase()}` : kind}</Typography>
      {line.what && <Typography variant="body2">{line.what}{line.quantity > 1 && ` × ${line.quantity}`}</Typography>}
      {line.patient && <Typography variant="body2" color="textSecondary">{line.patient.name} (no. {line.patient.patientNo})</Typography>}
      {line.isRefund && <Typography variant="body2" color="textSecondary">Paid on {formatPastDay(line.paidOn)}</Typography>}
      <Box sx={{ display: { xs: 'block', sm: 'none' }, color: 'text.secondary' }}><HowMuch line={line} /></Box>
    </>
  )
}

/** Each line with what it was worked out from, so that it can be checked with a pocket calculator. */
const lineColumns = (isOwn) => [
  {
    label: 'Day',
    render: (line) => (
      <>
        <Typography variant="body2" sx={{ whiteSpace: 'nowrap' }}>{formatPastDay(line.day)}</Typography>
        <Typography variant="body2" color="textSecondary">{line.billId ? <Link component={RouterLink} to={billPath(line.billId)}>Bill {line.billNo}</Link> : `Bill ${line.billNo}`}</Typography>
      </>
    ),
  },
  { label: 'Work', render: (line) => <Work line={line} /> },
  { label: 'Worked out', wide: true, render: (line) => <HowMuch line={line} /> },
  { label: 'Share', align: 'right', nowrap: true, render: (line) => <Typography sx={{ fontWeight: 700, color: red(line.share) }}>{signedMoney(line.share)}</Typography> },
  {
    label: 'Payroll',
    wide: true,
    nowrap: true,
    render: (line) => (line.run ? <Link component={RouterLink} to={isOwn ? mySharePath({ payrollId: line.run.id }) : payrollPath(line.run.id)}>No. {line.run.runNo}</Link> : <Typography variant="body2" color="textSecondary">Not yet</Typography>),
  },
]

/** One doctor's share for some days or a payroll, on screen and on paper. */
function ShareStatement({ statement, isOwn = false, isOld = false }) {
  const { kinds, totals, lines, terms, unfinished } = statement
  return (
    <>
      <Box sx={{ opacity: isOld ? 0.5 : 1, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5, '@media print': { display: 'none' } }} aria-busy={isOld}>
        <Figures
          items={[
            { label: 'Share', value: signedMoney(totals.share), note: totals.refunds < 0 && `${formatMoney(-totals.refunds)} was taken back for refunds` },
            { label: isOwn ? 'Came in for your work' : 'Came in for their work', value: signedMoney(totals.cameIn), note: 'Before tax, less discounts' },
            { label: 'In a finished payroll', value: signedMoney(totals.settled) },
            { label: 'Still open', value: signedMoney(totals.open), note: totals.open < 0 ? 'Set off against later work' : totals.open > 0 && 'Goes into the next payroll' },
          ]}
        />
        {unfinished > 0 && <Alert severity="info">{unfinished === 1 ? 'One paid visit is' : `${unfinished} paid visits are`} not ended yet. A visit counts once the doctor has ended it.</Alert>}
        <Columns
          side={
            <>
              <Panel title="By kind of work">
                {kinds.length === 0 && <Typography color="textSecondary">Nothing yet.</Typography>}
                {kinds.map((row) => (
                  <Box key={row.kind} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 1, borderTop: `1px solid ${tokens.line}` }}>
                    <Box>
                      <Typography sx={{ fontWeight: 600 }}>{SHARE_KINDS[row.kind].label}</Typography>
                      <Typography variant="body2" color="textSecondary">{[row.count, row.refunds > 0 && `${row.refunds} refunded`, `${signedMoney(row.cameIn)} came in`].filter((part) => part !== false).join(' · ')}</Typography>
                    </Box>
                    <Typography sx={{ fontWeight: 700, whiteSpace: 'nowrap', color: red(row.share) }}>{signedMoney(row.share)}</Typography>
                  </Box>
                ))}
              </Panel>
              <Panel title="What was agreed">
                {terms.length === 0 && <Typography color="textSecondary">No share is set.</Typography>}
                {terms.map((item, index) => (
                  <Box key={index} sx={{ py: 1, borderTop: `1px solid ${tokens.line}` }}>
                    <Typography>{sayTerms(item)}</Typography>
                    <Typography variant="body2" color="textSecondary">For bills paid from {formatDay(item.effectiveFrom)}</Typography>
                  </Box>
                ))}
                <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>The percentage of the day the bill was paid counts. A refund takes back the same amount.</Typography>
              </Panel>
            </>
          }
        >
          <DataTable query={{ data: lines.map((line) => ({ ...line, id: line.key })) }} columns={lineColumns(isOwn)} empty="Nothing came in for this work on these days." />
        </Columns>
      </Box>
      <ShareSheet statement={statement} />
    </>
  )
}

export default ShareStatement
