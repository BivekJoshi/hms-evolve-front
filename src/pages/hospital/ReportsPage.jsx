import { useSearchParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import BedReport from '../../components/report/BedReport.jsx'
import DepositReport from '../../components/report/DepositReport.jsx'
import EmergencyReport from '../../components/report/EmergencyReport.jsx'
import IncomeReport from '../../components/report/IncomeReport.jsx'
import MedicineReport from '../../components/report/MedicineReport.jsx'
import PeriodPicker from '../../components/report/PeriodPicker.jsx'
import TheatreReport from '../../components/report/TheatreReport.jsx'
import WaitingReport from '../../components/report/WaitingReport.jsx'
import { LIMIT_FIELDS, REPORTS } from '../../constants/reports.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useLimits, useReport, useSaveLimits } from '../../hooks/useReport.js'
import { hospitalDay, ownMonthOf } from '../../utils/hospitalTime.js'

const VIEWS = { income: IncomeReport, deposits: DepositReport, beds: BedReport, medicines: MedicineReport, theatre: TheatreReport, waiting: WaitingReport, emergency: EmergencyReport }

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

/** When the dashboard warns. Only the admin sets this. */
function LimitsButton() {
  const { data: limits } = useLimits({ enabled: true })
  const dialogs = useFormDialog({ limits: useSaveLimits() })
  const set = () =>
    dialogs.open('limits', {
      title: 'Set warnings',
      text: 'The dashboard shows a warning to the people who can help when one of these is passed. Leave a field empty for no warning.',
      fields: LIMIT_FIELDS,
      initialValues: limits,
      submitLabel: 'Save warnings',
    })
  return (
    <>
      <Button variant="outlined" onClick={set} disabled={!limits}>Set warnings</Button>
      <FormDialogs {...dialogs} />
    </>
  )
}

/** Reports over a period. The address keeps which one and which days, so it can be shared or reopened. */
function ReportsPage() {
  const { can } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const today = hospitalDay()
  const asked = searchParams.get('report')
  const name = Object.hasOwn(REPORTS, asked ?? '') ? asked : 'income'
  const from = searchParams.get('from') ?? ownMonthOf(today).from
  const to = searchParams.get('to') ?? today
  const page = Number(searchParams.get('page')) || 1
  const change = (next) => setSearchParams({ report: name, from, to, ...next }, { replace: true })

  return (
    <Box>
      <PageHeader title="Reports" action={can('limit:manage') && <LimitsButton />} />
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
