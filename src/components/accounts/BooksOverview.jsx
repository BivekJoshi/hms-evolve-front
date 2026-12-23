import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import PageLoader from '../common/PageLoader.jsx'
import Figures from '../common/Figures.jsx'
import Panel from '../common/Panel.jsx'
import EntryLines from './EntryLines.jsx'
import SourceName from './SourceName.jsx'
import { booksPath, ledgerPath, newEntryPath, ROUTES } from '../../constants/routes.js'
import { useBooksOverview, useJournal } from '../../hooks/useAccounts.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney, signedMoney } from '../../utils/format.js'
import { formatDay, formatMoment, hospitalDay, monthOf, sayThisMonth } from '../../utils/hospitalTime.js'

/** Amounts that open their account, the total last. */
function AccountList({ rows, total }) {
  return (
    <Box component="dl" sx={{ m: 0 }}>
      {rows.map(({ id, name, amount, note }) => (
        <Box key={id} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 1, borderTop: `1px solid ${tokens.line}` }}>
          <Typography component="dt" sx={{ minWidth: 0 }}>
            <Link component={RouterLink} to={ledgerPath(id)} color="inherit" underline="hover">{name}</Link>
            {note && <Typography component="span" variant="body2" color="textSecondary" sx={{ display: 'block' }}>{note}</Typography>}
          </Typography>
          <Typography component="dd" sx={{ m: 0, fontWeight: 600, whiteSpace: 'nowrap' }} color={amount < 0 ? 'error' : undefined}>{signedMoney(amount)}</Typography>
        </Box>
      ))}
      {total !== undefined && (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 1, borderTop: `1px solid ${tokens.lineStrong}` }}>
          <Typography component="dt" sx={{ fontWeight: 700 }}>In all</Typography>
          <Typography component="dd" sx={{ m: 0, fontWeight: 700, whiteSpace: 'nowrap' }}>{signedMoney(total)}</Typography>
        </Box>
      )}
    </Box>
  )
}

const addUp = (rows) => rows.reduce((sum, row) => sum + Math.round(row.amount * 100), 0) / 100

/** Where the money is, what is owed, how the month goes, and the last things that were written. */
function BooksOverview() {
  const { data, isPending, error } = useBooksOverview()
  const { from, to } = monthOf(hospitalDay())
  const recent = useJournal({ from, to, group: 'ENTRIES', pageSize: 6 })

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>
  const { money, stock, store, owed, month, closedThrough, cashCountedAt, hasOpening } = data
  const thisMonth = sayThisMonth(month.from)
  const statement = `${booksPath('statements')}&from=${month.from}&to=${month.to}` // the same days as here
  const hasCountedToday = cashCountedAt && hospitalDay(cashCountedAt) === hospitalDay()

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
      {!hasOpening && (
        <Alert severity="info" action={<Button component={RouterLink} to={newEntryPath('OPENING')} color="inherit" size="small">Enter opening balances</Button>}>
          The books only know what happened in this app. Enter what the hospital had and owed when you began, so that the bank, loans and equipment are right.
        </Alert>
      )}
      <Figures
        items={[
          { label: `Earned ${thisMonth}`, value: signedMoney(month.income), to: statement },
          { label: `Spent ${thisMonth}`, value: signedMoney(month.expenses), to: statement },
          { label: month.profit < 0 ? 'Loss so far' : 'Profit so far', value: formatMoney(Math.abs(month.profit)), note: `Since ${formatDay(month.from)}`, to: statement },
          { label: 'Medicines in stock', value: signedMoney(stock.amount), note: 'At what they cost', to: ledgerPath(stock.id) },
          { label: 'In the general store', value: signedMoney(store.amount), note: 'At what it cost', to: ledgerPath(store.id) },
        ]}
      />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5, alignItems: 'start' }}>
        <Panel title="Where the money is" action={<Button component={RouterLink} to={booksPath('cash')}>{hasCountedToday ? 'Cash counts' : 'Count the cash'}</Button>}>
          <AccountList rows={money.map((row) => (row.role === 'CASH' ? { ...row, note: cashCountedAt ? `Last counted ${formatMoment(cashCountedAt)}` : 'Never counted' } : row))} total={addUp(money)} />
        </Panel>
        <Panel title="What the hospital owes">
          <AccountList rows={owed} total={addUp(owed)} />
        </Panel>
      </Box>
      <Panel title={`Written by hand ${thisMonth}`} action={<Button component={RouterLink} to={booksPath('journal')}>Whole journal</Button>}>
        {recent.data?.rows.length === 0 && <Typography color="textSecondary">No expenses or other entries yet.</Typography>}
        {recent.data?.rows.map((row) => (
          <Box key={`${row.source} ${row.sourceId}`} sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '140px minmax(0, 2fr) minmax(0, 3fr)' }, columnGap: 2, rowGap: 0.5, py: 1.25, borderTop: `1px solid ${tokens.line}` }}>
            <Typography color="textSecondary">{formatDay(row.day)}</Typography>
            <Box sx={{ minWidth: 0 }}><SourceName row={row} /></Box>
            <Box sx={{ minWidth: 0 }}><EntryLines isNarrow lines={row.lines} /></Box>
          </Box>
        ))}
      </Panel>
      <Typography variant="body2" color="textSecondary">
        {closedThrough ? `The books are closed up to ${formatDay(closedThrough)}. ` : ''}
        What patients in beds have run up so far counts as earned when their bill is made. <Link component={RouterLink} to={ROUTES.REPORTS}>Reports</Link> show income day by day.
      </Typography>
    </Box>
  )
}

export default BooksOverview
