import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import Section from './Section.jsx'
import DataTable from '../common/DataTable.jsx'
import PageLoader from '../common/PageLoader.jsx'
import StatusChip from '../common/StatusChip.jsx'
import GiveMedicines from '../ward/GiveMedicines.jsx'
import { wardChartPath } from '../../constants/routes.js'
import { OUTCOMES } from '../../constants/wardChart.js'
import { useSection } from '../../hooks/useRecords.js'
import { useWardChart } from '../../hooks/useWardChart.js'
import { formatPastMoment } from '../../utils/hospitalTime.js'

/** The stay the patient is in: what is due, and writing down each dose. */
function StayNow({ admissionId, patient }) {
  const { data: chart, error } = useWardChart(admissionId)
  if (chart) return <GiveMedicines chart={chart} patient={patient} />
  return error ? <Alert severity="error">{error.message}</Alert> : <PageLoader />
}

const COLUMNS = [
  { label: 'When', nowrap: true, render: (row) => <Link component={RouterLink} to={wardChartPath(row.admissionId)}>{formatPastMoment(row.givenAt)}</Link> },
  { label: 'Medicine', render: (row) => <Typography sx={{ fontWeight: 600, textDecoration: row.cancelledAt ? 'line-through' : 'none' }}>{row.medicine}</Typography> },
  { label: 'What happened', nowrap: true, render: (row) => (row.cancelledAt ? <StatusChip status="X" meta={{ X: { label: 'Mistake', color: 'default' } }} /> : <StatusChip status={row.outcome} meta={OUTCOMES} />) },
  { label: 'Dose', render: (row) => row.dose ?? '—' },
  { label: 'Note', render: (row) => [row.note, row.cancelReason].filter(Boolean).join('. ') || '—' },
  { label: 'By', render: (row) => [row.recordedBy, row.checkedBy && `checked by ${row.checkedBy}`].filter(Boolean).join(', ') },
]

/** Every dose given, held back or refused on a ward: this stay's to work with, earlier ones to read. */
function DosesSection({ record }) {
  const { patient, now } = record
  const query = useSection(patient.id, 'doses')
  const stayId = now.stay?.status === 'ADMITTED' ? now.stay.id : null

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
      {stayId && <StayNow admissionId={stayId} patient={patient} />}
      <Section query={query}>
        {({ rows, total }) => {
          const earlier = rows.filter((row) => row.admissionId !== stayId)
          return (
            <>
              {(!stayId || earlier.length > 0) && (
                <DataTable
                  query={{ data: earlier }}
                  columns={COLUMNS}
                  empty="Nothing has been given on a ward yet."
                  toolbar={stayId && <Typography variant="h3" component="h2" sx={{ px: 2.5, py: 2 }}>Earlier stays</Typography>}
                />
              )}
              {total > rows.length && <Typography variant="body2" color="textSecondary">Read from the latest {rows.length} of {total} doses.</Typography>}
            </>
          )
        }}
      </Section>
    </Box>
  )
}

export default DosesSection
