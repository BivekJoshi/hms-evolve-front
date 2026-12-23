import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import PageHeader from '../components/common/PageHeader.jsx'
import Panel from '../components/common/Panel.jsx'
import BedBoard from '../components/dashboard/BedBoard.jsx'
import EarningsChart from '../components/dashboard/EarningsChart.jsx'
import FirstSteps from '../components/dashboard/FirstSteps.jsx'
import NeedsAttention from '../components/dashboard/NeedsAttention.jsx'
import { BloodQueue, EmergencyQueue, ImagingQueue, Inpatients, LabQueue, PrescriptionQueue, WaitingPatients } from '../components/dashboard/Queues.jsx'
import { CleaningQueue, StorePanel, StoreRequestQueue } from '../components/dashboard/ServicePanels.jsx'
import StockPanel from '../components/dashboard/StockPanel.jsx'
import TodayFigures from '../components/dashboard/TodayFigures.jsx'
import { BILLING_CYCLES } from '../constants/plans.js'
import { ROUTES } from '../constants/routes.js'
import { useAuth } from '../hooks/useAuth.js'
import { useHospitalOverview } from '../hooks/useKyb.js'
import { formatDate } from '../utils/format.js'
import { formatLongDay, hospitalDay } from '../utils/hospitalTime.js'

/** Who has something that can need attention. */
const ATTENTION_FOR = ['staff:manage', 'medicine:manage', 'appointment:check-in', 'admission:manage', 'lab:work', 'vitals:record']

/** The one thing this person starts most often. */
function MainAction({ can }) {
  if (can('appointment:book')) {
    return (
      <Button variant="contained" size="large" startIcon={<AddOutlined />} component={RouterLink} to={ROUTES.NEW_APPOINTMENT}>
        New appointment
      </Button>
    )
  }
  if (can('pharmacy:dispense')) {
    return (
      <Button variant="contained" size="large" component={RouterLink} to={ROUTES.PHARMACY_SALE}>
        Sell without a prescription
      </Button>
    )
  }
  return null
}

/** The hospital's own account with HMS Evolve, for its admin. */
function HospitalNote() {
  const { data } = useHospitalOverview()
  if (!data) return null
  const { hospital, staffCount } = data
  const facts = [
    `Verified on ${formatDate(hospital.activatedAt)}`,
    `${staffCount} staff ${staffCount === 1 ? 'account' : 'accounts'}`,
    hospital.plan && `${hospital.plan.name} plan, billed ${BILLING_CYCLES[hospital.billingCycle].label.toLowerCase()}`,
  ]
  return (
    <Typography variant="body2" color="textSecondary" sx={{ mt: 2.5 }}>
      {facts.filter(Boolean).join(' · ')}
    </Typography>
  )
}

/** The hospital right now, as far as this person works with it: what is waiting, and who is where. */
function DashboardPage() {
  const { can } = useAuth()
  const today = formatLongDay(hospitalDay())

  const main = [
    can('emergency:view') && <EmergencyQueue key="emergency" />,
    can('appointment:view') && <WaitingPatients key="waiting" />,
    can('pharmacy:dispense') && <PrescriptionQueue key="prescriptions" />,
    can('lab:work') && <LabQueue key="samples" status="WAITING" title="Samples to take" empty="No samples to take. Orders appear here once they are paid." />,
    can('imaging:work') && <ImagingQueue key="pictures" status="WAITING" title="Pictures to take" empty="No pictures to take. Orders appear here once they are paid." />,
    // Nurses may clean too, but it isn't what they come for.
    can('cleaning:work') && !can('appointment:view') && <CleaningQueue key="cleaning" />,
    can('report:view') && <EarningsChart key="earnings" />,
  ].filter(Boolean)
  const side = [
    ATTENTION_FOR.some(can) && <NeedsAttention key="attention" />,
    can('admission:manage') && <BedBoard key="beds" />,
    can('blood:work') && <BloodQueue key="blood" />,
    can('lab:work') && <LabQueue key="results" status="SAMPLED" title="Results to enter" empty="No samples are waiting for results." />,
    can('imaging:work') && <ImagingQueue key="reports" status="TAKEN" title="Reports to write" empty="No pictures are waiting for a report." />,
    can('admission:view') && !can('admission:manage') && <Inpatients key="inpatients" />,
    can('store:manage') && <StoreRequestQueue key="store-requests" />,
  ].filter(Boolean)
  // Short lists, next to each other under the main column.
  const stock = [can('medicine:manage') && <StockPanel key="stock" />, can('store:manage') && <StorePanel key="store" />].filter(Boolean)

  if (main.length === 0) {
    return (
      <Box>
        <PageHeader title="Today" description={today} />
        <Panel title="Nothing here yet">
          <Typography color="textSecondary">
            Your account works, but your role has no pages of its own. If you need to book, bill or see patients, ask your hospital admin to change your role.
          </Typography>
        </Panel>
      </Box>
    )
  }

  const column = { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5, alignContent: 'start' }

  return (
    <Box>
      <PageHeader title="Today" description={today} action={<MainAction can={can} />} />
      {can('staff:manage') && <FirstSteps />}
      <TodayFigures />
      <Box sx={{ ...column, mt: 2.5, gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: side.length ? 'minmax(0, 1fr) 380px' : 'minmax(0, 1fr)' } }}>
        <Box sx={column}>
          {main}
          {stock.length > 0 && <Box sx={{ ...column, gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: `repeat(${stock.length}, minmax(0, 1fr))` } }}>{stock}</Box>}
        </Box>
        {side.length > 0 && <Box sx={column}>{side}</Box>}
      </Box>
      {can('staff:manage') && <HospitalNote />}
    </Box>
  )
}

export default DashboardPage
