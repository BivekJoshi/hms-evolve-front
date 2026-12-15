import { useSearchParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import BedReport from '../../components/report/BedReport.jsx'
import DepositReport from '../../components/report/DepositReport.jsx'
import IncomeReport from '../../components/report/IncomeReport.jsx'
import MedicineReport from '../../components/report/MedicineReport.jsx'
import PeriodPicker from '../../components/report/PeriodPicker.jsx'
import { REPORTS } from '../../constants/reports.js'
import { useReport } from '../../hooks/useReport.js'
import { hospitalDay, monthOf } from '../../utils/hospitalTime.js'

const VIEWS = { income: IncomeReport, deposits: DepositReport, beds: BedReport, medicines: MedicineReport }

/** One report, read only when it is opened. */
function Report({ name, params, onPageChange }) {
  const { data, isPending, error, isPlaceholderData } = useReport(name, params)
  const View = VIEWS[name]

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>
  return (
    <Box sx={{ opacity: isPlaceholderData ? 0.5 : 1 }} aria-busy={isPlaceholderData}>
      <View data={data} onPageChange={onPageChange} />
    </Box>
  )
}

/** Reports over a period. The address keeps which one and which days, so it can be shared or reopened. */
function ReportsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const today = hospitalDay()
  const asked = searchParams.get('report')
  const name = Object.hasOwn(REPORTS, asked ?? '') ? asked : 'income'
  const from = searchParams.get('from') ?? monthOf(today).from
  const to = searchParams.get('to') ?? today
  const page = Number(searchParams.get('page')) || 1
  const change = (next) => setSearchParams({ report: name, from, to, ...next }, { replace: true })

  return (
    <Box>
      <PageHeader title="Reports" />
      <Box sx={{ mb: 2 }}>
        <PeriodPicker from={from} to={to} onChange={change} />
      </Box>
      <Tabs value={name} onChange={(event, report) => change({ report })} variant="scrollable" allowScrollButtonsMobile sx={{ mb: 2.5 }}>
        {Object.entries(REPORTS).map(([key, label]) => (
          <Tab key={key} value={key} label={label} />
        ))}
      </Tabs>
      <Report key={name} name={name} params={{ from, to, ...(name === 'medicines' && { page }) }} onPageChange={(next) => change({ page: String(next) })} />
    </Box>
  )
}

export default ReportsPage
