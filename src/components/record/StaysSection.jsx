import { Link as RouterLink } from 'react-router'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import Section from './Section.jsx'
import Columns from '../common/Columns.jsx'
import DataTable from '../common/DataTable.jsx'
import StatusChip from '../common/StatusChip.jsx'
import SurgeryPanel from '../theatre/SurgeryPanel.jsx'
import { ADMISSION_STATUS, describeBed, statusOf, STAY_OUTCOMES } from '../../constants/admission.js'
import { admissionPath, surgeryPath } from '../../constants/routes.js'
import { SURGERY_STATUS } from '../../constants/theatre.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useSection } from '../../hooks/useRecords.js'
import { formatMoney } from '../../utils/format.js'
import { formatPastDay, formatPastMoment } from '../../utils/hospitalTime.js'

const heading = (text) => <Typography variant="h3" component="h2" sx={{ px: 2.5, py: 2 }}>{text}</Typography>
const strong = (to, text) => <Link component={RouterLink} to={to} sx={{ fontWeight: 600 }}>{text}</Link>

const OPERATIONS = [
  { label: 'Operation', render: (row) => <>{strong(surgeryPath(row.id), row.operation)}{row.site && <Typography variant="body2" color="textSecondary">{row.site}</Typography>}</> },
  { label: 'When', nowrap: true, render: (row) => formatPastMoment(row.begunAt ?? row.startsAt) },
  { label: 'Surgeon', render: (row) => row.surgeon },
  { label: 'Room', render: (row) => row.room },
  { label: 'Status', render: (row) => <><StatusChip status={row.status} meta={SURGERY_STATUS} />{row.cancelReason && <Typography variant="body2" color="textSecondary">{row.cancelReason}</Typography>}</> },
]

/** Every stay in the hospital this person may open, and for nurses and doctors the operations in them. */
function StaysSection({ record }) {
  const { can } = useAuth()
  const { patient, now } = record
  const query = useSection(patient.id, 'stays')
  const stayId = now.stay?.status === 'ADMITTED' ? now.stay.id : null
  const seesTheatre = can('surgery:view')
  const seesMoney = can('admission:account')

  const columns = [
    { label: 'Stay', nowrap: true, render: (row) => strong(admissionPath(row.id), row.admissionNo ? `No. ${row.admissionNo}` : 'Waiting for a bed') },
    { label: 'From', nowrap: true, render: (row) => (row.admittedAt ? formatPastDay(row.admittedAt) : '—') },
    { label: 'To', nowrap: true, render: (row) => (row.dischargedAt ? formatPastDay(row.dischargedAt) : '—') },
    { label: 'Bed', render: (row) => (row.bed ? describeBed(row.bed) : '—') },
    { label: 'Doctor', render: (row) => row.doctor.name },
    {
      label: 'Status',
      render: (row) => (
        <>
          <StatusChip status={statusOf(row)} meta={ADMISSION_STATUS} />
          {row.status === 'DISCHARGED' && row.outcome && <Typography variant="body2" color="textSecondary">{[STAY_OUTCOMES[row.outcome], row.outcomeNote].filter(Boolean).join(': ')}</Typography>}
        </>
      ),
    },
    ...(seesMoney ? [{ label: 'Bill', align: 'right', nowrap: true, render: (row) => (row.admittedAt ? formatMoney(row.paidBill?.total ?? row.total) : '—') }] : []),
  ]

  return (
    <Section query={query}>
      {({ rows, operations }) => {
        const earlier = operations.filter((operation) => operation.admissionId !== stayId)
        return (
          <Columns side={seesTheatre && stayId && <SurgeryPanel admissionId={stayId} canPlan={can('surgery:plan')} />}>
            <DataTable query={{ data: rows }} columns={columns} empty="Never stayed in the hospital." />
            {seesTheatre && earlier.length > 0 && <DataTable query={{ data: earlier }} columns={OPERATIONS} toolbar={heading(stayId ? 'Operations in earlier stays' : 'Operations')} />}
          </Columns>
        )
      }}
    </Section>
  )
}

export default StaysSection
