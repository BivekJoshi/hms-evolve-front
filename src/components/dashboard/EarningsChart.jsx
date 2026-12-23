import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Skeleton from '@mui/material/Skeleton'
import ColumnChart from '../common/ColumnChart.jsx'
import Panel from '../common/Panel.jsx'
import { ROUTES } from '../../constants/routes.js'
import { RECENT_DAYS, useRecentIncome } from '../../hooks/useReport.js'
import { formatMoney, signedMoney } from '../../utils/format.js'
import { dayInMonth, formatDay, lastDays } from '../../utils/hospitalTime.js'

const compact = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 })

/** "0", "2,500", "50K", "1.5L": thousands and lakhs, as money is counted in Nepal. */
function shortAmount(amount) {
  const size = Math.abs(amount)
  if (size >= 1e5) return `${compact.format(amount / 1e5)}L`
  if (size >= 1e4) return `${compact.format(amount / 1e3)}K`
  return compact.format(amount)
}

/** The last two weeks' income, a column a day. The report behind it has the same days as a table. */
function EarningsChart() {
  const { data, isPending, error } = useRecentIncome()
  const byDay = new Map(data?.days.map((row) => [row.day, row]))
  // A day without bills is not in the report, and is a gap here, not a missing column.
  const rows = data ? lastDays(data.to, RECENT_DAYS).map((day) => byDay.get(day) ?? { day, earned: 0, bills: 0 }) : []

  return (
    <Panel
      title="Earned each day"
      note={data && `${formatMoney(data.totals.earned)} in the last ${RECENT_DAYS} days`}
      action={
        data && (
          <Button size="small" component={RouterLink} to={`${ROUTES.REPORTS}?report=income&from=${data.from}&to=${data.to}`}>
            Open report
          </Button>
        )
      }
    >
      {isPending && <Skeleton variant="rounded" height={192} />}
      {error && <Alert severity="error">{error.message}</Alert>}
      {data && (
        <ColumnChart
          strongLast
          sayTick={shortAmount}
          summary={`Earned each day: ${rows.map((row) => `${formatDay(row.day)}, ${signedMoney(row.earned)}`).join('; ')}`}
          bars={rows.map(({ day, earned, bills }) => ({ key: day, value: earned, label: dayInMonth(day), title: signedMoney(earned), note: `${formatDay(day)} · ${bills === 1 ? '1 bill' : `${bills} bills`}` }))}
        />
      )}
    </Panel>
  )
}

export default EarningsChart
