import { Link as RouterLink, useSearchParams } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import AccountChart from '../../components/accounts/AccountChart.jsx'
import BooksOverview from '../../components/accounts/BooksOverview.jsx'
import CashCounts from '../../components/accounts/CashCounts.jsx'
import Closings from '../../components/accounts/Closings.jsx'
import Journal from '../../components/accounts/Journal.jsx'
import Statements from '../../components/accounts/Statements.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import { BOOK_VIEWS } from '../../constants/accounts.js'
import { newEntryPath } from '../../constants/routes.js'
import { useAccounts } from '../../hooks/useAccounts.js'
import { useEntryForms } from '../../hooks/useEntryForms.js'
import { hospitalDay, ownMonthOf } from '../../utils/hospitalTime.js'

const VIEWS = { overview: BooksOverview, journal: Journal, statements: Statements, chart: AccountChart, cash: CashCounts, closing: Closings }

/** The hospital's books. The address keeps which part and which days, so it can be reopened. */
function AccountsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { data: accounts } = useAccounts()
  const { open, dialogs } = useEntryForms(accounts)
  const today = hospitalDay()
  const { view: asked, ...rest } = Object.fromEntries(searchParams)
  const view = Object.hasOwn(BOOK_VIEWS, asked ?? '') ? asked : 'overview'
  const params = { from: ownMonthOf(today).from, to: today, ...rest }
  const View = VIEWS[view]

  const show = (next) => setSearchParams(Object.fromEntries(Object.entries(next).filter(([, value]) => value)), { replace: true })

  return (
    <Box>
      <Box sx={{ '@media print': { display: 'none' } }}>
        <PageHeader
          title="Accounts"
          action={
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.25 }}>
              <Button component={RouterLink} to={newEntryPath('GENERAL')} color="inherit">Journal entry</Button>
              <Button variant="outlined" onClick={() => open('TRANSFER')} disabled={!accounts}>Move money</Button>
              <Button variant="outlined" onClick={() => open('INCOME')} disabled={!accounts}>Other income</Button>
              <Button variant="contained" onClick={() => open('EXPENSE')} disabled={!accounts}>Write an expense</Button>
            </Box>
          }
        />
        <Tabs value={view} onChange={(event, next) => show({ view: next })} variant="scrollable" allowScrollButtonsMobile sx={{ mb: 2.5 }}>
          {Object.entries(BOOK_VIEWS).map(([key, label]) => (
            <Tab key={key} value={key} label={label} />
          ))}
        </Tabs>
      </Box>
      <View key={view} params={params} onChange={(next) => show({ view, ...rest, ...next })} />
      <FormDialogs {...dialogs} />
    </Box>
  )
}

export default AccountsPage
