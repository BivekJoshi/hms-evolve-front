import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import DownloadOutlined from '@mui/icons-material/DownloadOutlined'
import Amounts from './Amounts.jsx'
import ComparedWith from './ComparedWith.jsx'
import Figures from '../common/Figures.jsx'
import DataTable from '../common/DataTable.jsx'
import Panel from '../common/Panel.jsx'
import { PAYMENT_METHODS } from '../../constants/billing.js'
import { INCOME_KINDS } from '../../constants/reports.js'
import { describeChange } from '../../helper/compare.js'
import { downloadCsv } from '../../helper/csv.js'
import { subtractMoney } from '../../helper/billMath.js'
import { formatMoney, signedMoney } from '../../utils/format.js'
import { formatDay } from '../../utils/hospitalTime.js'

const columns = [
  { label: 'Day', nowrap: true, render: (row) => formatDay(row.day) },
  { label: 'Bills', align: 'right', render: (row) => row.bills },
  { label: 'Discount', align: 'right', nowrap: true, render: (row) => signedMoney(row.discount) },
  { label: 'Tax', align: 'right', nowrap: true, render: (row) => signedMoney(row.tax) },
  { label: 'Refunded', align: 'right', nowrap: true, render: (row) => signedMoney(row.refunded) },
  { label: 'Earned', align: 'right', nowrap: true, render: (row) => <strong>{signedMoney(row.earned)}</strong> },
]

/** What was earned, for what, and what came into the till. */
function IncomeReport({ data }) {
  const { from, to, days, totals, kinds, insurers, takings, before } = data
  const earlier = before?.totals
  const inTill = Object.keys(PAYMENT_METHODS)
    .map((method) => [PAYMENT_METHODS[method], subtractMoney(takings.collected[method] ?? 0, takings.refunded[method] ?? 0)])
    .filter(([, amount]) => amount !== 0)
  const tillTotal = inTill.reduce((sum, [, amount]) => subtractMoney(sum, -amount), 0)

  const download = () =>
    downloadCsv(`income-${from}-to-${to}.csv`, [
      ['Day', 'Bills', 'Discount', 'Tax', 'Refunded', 'Earned'],
      ...days.map((row) => [row.day, row.bills, row.discount, row.tax, row.refunded, row.earned]),
      ['Total', totals.bills, totals.discount, totals.tax, totals.refunded, totals.earned],
    ])

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
      <Figures
        items={[
          { label: 'Earned', value: signedMoney(totals.earned), was: describeChange(totals.earned, earlier?.earned, signedMoney), note: totals.tax ? `${signedMoney(totals.tax)} of it is tax` : undefined },
          { label: 'Bills', value: totals.bills, was: describeChange(totals.bills, earlier?.bills) },
          { label: 'Refunded', value: signedMoney(totals.refunded), was: describeChange(totals.refunded, earlier?.refunded, signedMoney) },
          { label: 'Discounts given', value: signedMoney(totals.discount), was: describeChange(totals.discount, earlier?.discount, signedMoney) },
        ]}
      />
      <ComparedWith before={before} />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5, alignItems: 'start' }}>
        <Panel title="Earned from">
          <Amounts
            rows={[
              ...kinds.filter((row) => row.amount !== 0).map((row) => [INCOME_KINDS[row.kind], row.amount]),
              totals.discount !== 0 && ['Discounts', -totals.discount],
              totals.tax !== 0 && ['Tax', totals.tax],
              ['Earned', totals.earned, true],
            ]}
          />
          {insurers.length > 0 && (
            <Typography variant="body2" color="textSecondary" sx={{ mt: 1.5 }}>
              Discounts for insurance: {insurers.map((row) => `${row.insurer} ${formatMoney(row.discount)} on ${row.bills === 1 ? '1 bill' : `${row.bills} bills`}`).join(', ')}.
            </Typography>
          )}
        </Panel>
        <Panel title="Money received">
          <Amounts rows={[...inTill, ['In all, after refunds', tillTotal, true]]} />
          <Typography variant="body2" color="textSecondary" sx={{ mt: 1.5 }}>
            {takings.depositsIn > 0 && `This includes ${formatMoney(takings.depositsIn)} paid in as deposits. `}
            {takings.depositsOut > 0 && `${formatMoney(takings.depositsOut)} of deposits was given back. `}
            A deposit counts as earned when it pays a bill, so the two totals can differ.
          </Typography>
        </Panel>
      </Box>
      <DataTable
        query={{ data: days.map((row) => ({ ...row, id: row.day })) }}
        columns={columns}
        empty="No bills or refunds in this period."
        toolbar={
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, p: 2 }}>
            <Typography variant="h3" component="h2">Day by day</Typography>
            <Button size="small" variant="outlined" startIcon={<DownloadOutlined />} onClick={download} disabled={days.length === 0}>
              Download for Excel
            </Button>
          </Box>
        }
      />
    </Box>
  )
}

export default IncomeReport
