import { useParams, useSearchParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import DataTable from '../../components/common/DataTable.jsx'
import Figures from '../../components/common/Figures.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import SourceName from '../../components/accounts/SourceName.jsx'
import PeriodPicker from '../../components/report/PeriodPicker.jsx'
import { ACCOUNT_TYPES } from '../../constants/accounts.js'
import { useLedger } from '../../hooks/useAccounts.js'
import { formatMoney, signedMoney } from '../../utils/format.js'
import { formatDay, hospitalDay, ownMonthOf } from '../../utils/hospitalTime.js'

const columns = [
  { label: 'Day', nowrap: true, render: (row) => formatDay(row.day) },
  { label: 'What', render: (row) => <Box sx={{ minWidth: 140 }}><SourceName row={row} /></Box> },
  { label: 'More', align: 'right', nowrap: true, render: (row) => row.amount > 0 && formatMoney(row.amount) },
  { label: 'Less', align: 'right', nowrap: true, render: (row) => row.amount < 0 && formatMoney(-row.amount) },
  { label: 'Then', align: 'right', nowrap: true, render: (row) => <strong>{signedMoney(row.balance)}</strong> },
]

/** One account: every line of a period, and what it held after each. */
function LedgerPage() {
  const { bookAccountId } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const today = hospitalDay()
  const from = searchParams.get('from') ?? ownMonthOf(today).from
  const to = searchParams.get('to') ?? today
  const page = searchParams.get('page') ?? '1'
  const query = useLedger(bookAccountId, { from, to, page })
  const { data, isPending, error } = query

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>
  const { account, opening, closing } = data
  const change = closing - opening

  return (
    <Box>
      <PageHeader title={account.name} description={`Account ${account.code}. ${ACCOUNT_TYPES[account.type].note}.`} />
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2 }}>
        <PeriodPicker from={from} to={to} onChange={(next) => setSearchParams({ from, to, ...next }, { replace: true })} />
        <Figures
          items={[
            { label: 'Before', value: signedMoney(opening) },
            { label: 'Change', value: signedMoney(Math.round(change * 100) / 100) },
            { label: `At the end of ${formatDay(to)}`, value: signedMoney(closing) },
          ]}
        />
        <DataTable
          query={{ ...query, data: { ...data, rows: data.rows.map((row) => ({ ...row, id: `${row.source} ${row.sourceId}` })) } }}
          columns={columns}
          empty="Nothing happened here in these days."
          onPageChange={(next) => setSearchParams({ from, to, page: String(next) }, { replace: true })}
        />
      </Box>
    </Box>
  )
}

export default LedgerPage
