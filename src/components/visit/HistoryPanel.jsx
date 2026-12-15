import Accordion from '@mui/material/Accordion'
import AccordionDetails from '@mui/material/AccordionDetails'
import AccordionSummary from '@mui/material/AccordionSummary'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import ExpandMoreOutlined from '@mui/icons-material/ExpandMoreOutlined'
import ConsultationRecord from './ConsultationRecord.jsx'
import Panel from '../common/Panel.jsx'
import { formatDay } from '../../utils/hospitalTime.js'

/** What happened on earlier visits to this hospital, latest first. */
function HistoryPanel({ history, total }) {
  return (
    <Panel title="Earlier visits">
      {history.length === 0 && <Typography color="text.secondary">None in this hospital.</Typography>}
      {history.map((visit) => (
        <Accordion key={visit.id} disableGutters elevation={0} sx={{ '&::before': { display: 'none' } }}>
          <AccordionSummary expandIcon={<ExpandMoreOutlined />} sx={{ px: 0 }}>
            <Box>
              <Typography sx={{ fontWeight: 600 }}>{visit.diagnosis}</Typography>
              <Typography variant="body2" color="text.secondary">
                {visit.kind === 'DISCHARGE' && 'Hospital stay, '}
                {formatDay(visit.finishedAt)} · {visit.doctor.name}
              </Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ px: 0 }}>
            <ConsultationRecord consultation={visit} />
          </AccordionDetails>
        </Accordion>
      ))}
      {total > history.length && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Showing the latest {history.length} of {total}.
        </Typography>
      )}
    </Panel>
  )
}

export default HistoryPanel
