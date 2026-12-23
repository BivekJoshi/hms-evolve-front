import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import HospitalLogo from '../common/HospitalLogo.jsx'
import OnPaper from '../common/OnPaper.jsx'
import PageLoader from '../common/PageLoader.jsx'
import PeriodPicker from '../report/PeriodPicker.jsx'
import StatementTable from './StatementTable.jsx'
import { ACCOUNT_TYPES, STATEMENTS } from '../../constants/accounts.js'
import DateField from '../../form/DateField.jsx'
import { useStatement } from '../../hooks/useAccounts.js'
import { useAuth } from '../../hooks/useAuth.js'
import { tokens } from '../../theme/tokens.js'
import { formatDay, formatPaperDay, formatPaperPeriod, formatPeriod, hospitalDay } from '../../utils/hospitalTime.js'

const spacing = { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 3.5 }
const held = (rows) => rows.map((row) => ({ ...row, amounts: [row.amount] }))

const Period = ({ from, to }) => <OnPaper paper={formatPaperPeriod(from, to)}>{formatPeriod(from, to)}</OnPaper>

function IncomeStatement({ report: { from, to, before, income, expenses, profit } }) {
  const headings = [<Period key="now" from={from} to={to} />, <Period key="before" {...before} />]
  const rows = (part) => part.rows.map((row) => ({ ...row, amounts: [row.amount, row.before] }))
  return (
    <Box sx={spacing}>
      <StatementTable title="Income" headings={headings} rows={rows(income)} total={{ name: 'All income', amounts: [income.total, income.before] }} />
      <StatementTable title="Expenses" headings={headings} rows={rows(expenses)} total={{ name: 'All expenses', amounts: [expenses.total, expenses.before] }} />
      <StatementTable isLast rows={[]} total={{ name: Math.min(profit.total, profit.before) < 0 ? 'Profit, or loss with a minus' : 'Profit', amounts: [profit.total, profit.before] }} />
    </Box>
  )
}

function BalanceSheet({ report: { assets, liabilities, equity } }) {
  const both = Math.round((liabilities.total + equity.total) * 100) / 100
  return (
    <Box sx={{ ...spacing, alignItems: 'start', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(2, minmax(0, 1fr))' }, columnGap: 6, '@media print': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
      <StatementTable isLast title={ACCOUNT_TYPES.ASSET.note} rows={held(assets.rows)} total={{ name: 'In all', amounts: [assets.total] }} />
      <Box sx={spacing}>
        <StatementTable title={ACCOUNT_TYPES.LIABILITY.note} rows={held(liabilities.rows)} total={{ name: 'All debts', amounts: [liabilities.total] }} />
        <StatementTable title={ACCOUNT_TYPES.EQUITY.note} rows={[...held(equity.rows), { name: equity.profit < 0 ? 'Lost so far' : 'Earned so far, less expenses', amounts: [equity.profit] }]} total={{ name: 'The owners’ part', amounts: [equity.total] }} />
        <StatementTable isLast rows={[]} total={{ name: 'Debts and the owners’ part', amounts: [both] }} />
      </Box>
    </Box>
  )
}

function TrialBalance({ report: { rows, totals } }) {
  return (
    <StatementTable
      isLast
      headings={['Debit', 'Credit']}
      rows={rows.map((row) => ({ ...row, name: `${row.code}  ${row.name}`, amounts: [row.debit || null, row.credit || null] }))}
      total={{ name: 'In all', amounts: [totals.debit, totals.credit] }}
    />
  )
}

const VIEWS = { 'income-statement': IncomeStatement, 'balance-sheet': BalanceSheet, 'trial-balance': TrialBalance }

/** The three statements an accountant, an auditor or the bank asks for, on screen and on paper. */
function Statements({ params, onChange }) {
  const { hospital } = useAuth()
  const { from, to, statement } = params
  const name = Object.hasOwn(STATEMENTS, statement ?? '') ? statement : 'income-statement'
  const isPeriod = name === 'income-statement'
  const { data, isPending, error, isPlaceholderData } = useStatement(name, isPeriod ? { from, to } : { day: to })
  const View = VIEWS[name]
  const when = isPeriod ? <Period from={from} to={to} /> : <>At the end of <OnPaper paper={formatPaperDay(to)}>{formatDay(to)}</OnPaper></>

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2 }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center', '@media print': { display: 'none' } }}>
        <ToggleButtonGroup exclusive size="small" value={name} onChange={(event, next) => next && onChange({ statement: next })} aria-label="Statement">
          {Object.entries(STATEMENTS).map(([key, label]) => (
            <ToggleButton key={key} value={key} sx={{ px: 1.5 }}>{label}</ToggleButton>
          ))}
        </ToggleButtonGroup>
        {isPeriod ? (
          <PeriodPicker from={from} to={to} onChange={onChange} />
        ) : (
          <DateField size="small" label="At the end of" value={to} onChange={(day) => day && onChange({ to: day, ...(day < from && { from: day }) })} max={hospitalDay()} />
        )}
        <Button variant="outlined" startIcon={<PrintOutlined />} onClick={() => window.print()} disabled={!data} sx={{ ml: { md: 'auto' } }}>Print</Button>
      </Box>
      {error && <Alert severity="error">{error.message}</Alert>}
      {isPending && <PageLoader />}
      {data && (
        <Paper variant="outlined" component="article" sx={{ borderColor: tokens.line, px: { xs: 2, md: 4 }, py: { xs: 2, md: 3 }, overflowX: 'auto', opacity: isPlaceholderData ? 0.5 : 1, '@media print': { border: 0, p: 0, overflow: 'visible', color: '#000' } }} aria-busy={isPlaceholderData}>
          <Box sx={{ mb: 3 }}>
            <HospitalLogo at={hospital.logoAt} height={48} maxWidth={180} sx={{ mb: 1 }} />
            <Typography color="textSecondary">{hospital.name}</Typography>
            <Typography variant="h2">{STATEMENTS[name]}</Typography>
            <Typography color="textSecondary">{when}</Typography>
          </Box>
          <View report={data} />
        </Paper>
      )}
    </Box>
  )
}

export default Statements
