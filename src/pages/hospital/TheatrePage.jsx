import { Link as RouterLink, useSearchParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import DayStepper from '../../components/common/DayStepper.jsx'
import DataTable from '../../components/common/DataTable.jsx'
import OnPaper from '../../components/common/OnPaper.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import { describeBed } from '../../constants/admission.js'
import { ROUTES, surgeryPath } from '../../constants/routes.js'
import { SURGERY_STATUS } from '../../constants/theatre.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useSurgeries } from '../../hooks/useTheatre.js'
import { describeAge, formatLongDay, formatPaperWeekday, formatTime, hospitalDay } from '../../utils/hospitalTime.js'

const columns = [
  { label: 'Time', nowrap: true, render: (row) => <Typography sx={{ fontWeight: 700 }}>{formatTime(row.startsAt)} – {formatTime(row.endsAt)}</Typography> },
  {
    label: 'Operation',
    render: (row) => (
      <>
        <Link component={RouterLink} to={surgeryPath(row.id)} sx={{ fontWeight: 600 }}>{row.operation}</Link>
        {row.site && <Typography variant="body2" color="textSecondary">{row.site}</Typography>}
        {row.isEmergency && <Typography variant="body2" color="error" sx={{ fontWeight: 600 }}>Emergency</Typography>}
      </>
    ),
  },
  {
    label: 'Patient',
    render: (row) => {
      return (
        <>
          <Typography>{row.patient.name}</Typography>
          <Typography variant="body2" color="textSecondary">{[describeAge(row.patient), `No. ${row.patient.patientNo}`, row.bed && describeBed(row.bed)].filter(Boolean).join(' · ')}</Typography>
        </>
      )
    },
  },
  {
    label: 'Team',
    render: (row) => (
      <>
        <Typography>{row.surgeon.name}</Typography>
        {row.anaesthetist && <Typography variant="body2" color="textSecondary">Anaesthetic: {row.anaesthetist.name}</Typography>}
      </>
    ),
  },
  { label: 'Status', render: (row) => <StatusChip status={row.status} meta={SURGERY_STATUS} /> },
]

/** The day's operations, room by room. The day lives in the address, so Back returns to it. */
function TheatrePage() {
  const { can } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const today = hospitalDay()
  const day = searchParams.get('day') ?? today
  const { data: surgeries, isPending, error } = useSurgeries({ day })
  const show = (next) => setSearchParams(next === today ? {} : { day: next }, { replace: true })

  const rooms = [...new Map((surgeries ?? []).map(({ room }) => [room.id, room])).values()].sort((a, b) => a.name.localeCompare(b.name))

  return (
    <Box>
      <PageHeader
        title="Operating theatre"
        description={<OnPaper paper={formatPaperWeekday(day)}>{formatLongDay(day)}</OnPaper>}
        action={
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.25 }}>
            {can('surgery:work') && <Button component={RouterLink} to={ROUTES.IMPLANTS}>Find an implant</Button>}
            <Button variant="outlined" color="inherit" startIcon={<PrintOutlined />} onClick={() => window.print()} disabled={!surgeries?.length}>
              Print list
            </Button>
          </Box>
        }
      />
      <DayStepper day={day} onChange={show} />
      {isPending && <PageLoader />}
      {error && <Alert severity="error">{error.message}</Alert>}
      {surgeries?.length === 0 && <Alert severity="info">No operations on this day. A doctor plans one from the patient’s stay.</Alert>}
      {rooms.map((room) => {
        const rows = surgeries.filter((surgery) => surgery.room.id === room.id)
        return (
          <Box key={room.id} component="section" sx={{ mb: 3 }}>
            <Typography variant="h3" component="h2" sx={{ mb: 1.25 }}>{room.name} ({rows.length})</Typography>
            <DataTable query={{ data: rows }} columns={columns} empty="" />
          </Box>
        )
      })}
    </Box>
  )
}

export default TheatrePage
