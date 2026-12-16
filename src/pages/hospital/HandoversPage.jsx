import { Link as RouterLink, useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import { wardChartPath } from '../../constants/routes.js'
import { useHandovers } from '../../hooks/useWardChart.js'
import { tokens } from '../../theme/tokens.js'
import { formatDay, formatMoment, formatTime } from '../../utils/hospitalTime.js'

/** What was open for one patient when the ward was handed over. */
function Line({ line }) {
  const isQuiet = !line.lateDoses.length && !line.readingDueAt && !line.note
  return (
    <Box component="li" sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '220px 1fr' }, columnGap: 2, py: 1, borderTop: `1px solid ${tokens.lineSoft}` }}>
      <Box>
        <Link component={RouterLink} to={wardChartPath(line.admissionId)} sx={{ fontWeight: 600 }}>{line.patient.name}</Link>
        <Typography variant="body2" color="textSecondary">Bed {line.bedName}</Typography>
      </Box>
      <Box>
        {line.lateDoses.length > 0 && <Typography color="error">Late: {line.lateDoses.join(', ')}</Typography>}
        {line.readingDueAt && <Typography color="error">Readings due since {formatMoment(line.readingDueAt)}</Typography>}
        {line.note && <Typography sx={{ whiteSpace: 'pre-line' }}>{line.note}</Typography>}
        {isQuiet && <Typography color="textSecondary">Nothing open</Typography>}
      </Box>
    </Box>
  )
}

/** The last handovers of one ward, as they were signed. */
function HandoversPage() {
  const { wardId } = useParams()
  const { data, isPending, error } = useHandovers(wardId)
  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>
  const { ward, handovers } = data

  return (
    <Box>
      <PageHeader title={`Handovers of ${ward.name}`} description="As they were on that day. Nothing here can be changed." />
      {handovers.length === 0 && <Alert severity="info">This ward was not handed over yet.</Alert>}
      <Box sx={{ display: 'grid', gap: 2.5 }}>
        {handovers.map((handover) => (
          <Panel
            key={handover.id}
            title={`${formatDay(handover.givenAt)}, ${formatTime(handover.givenAt)}`}
            note={`${handover.givenBy} handed over. ${handover.takenAt ? `${handover.takenBy} took over, ${formatMoment(handover.takenAt)}` : 'Nobody has confirmed it'}`}
          >
            {handover.note && <Typography sx={{ whiteSpace: 'pre-line', mb: 1 }}>{handover.note}</Typography>}
            {handover.lateReason && <Typography sx={{ mb: 1 }}><strong>Why something was late:</strong> {handover.lateReason}</Typography>}
            <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
              {handover.lines.map((line) => <Line key={line.id} line={line} />)}
            </Box>
          </Panel>
        ))}
      </Box>
    </Box>
  )
}

export default HandoversPage
