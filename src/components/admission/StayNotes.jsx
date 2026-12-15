import Accordion from '@mui/material/Accordion'
import AccordionDetails from '@mui/material/AccordionDetails'
import AccordionSummary from '@mui/material/AccordionSummary'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import ExpandMoreOutlined from '@mui/icons-material/ExpandMoreOutlined'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import Panel from '../common/Panel.jsx'
import ConsultationRecord from '../visit/ConsultationRecord.jsx'
import { NOTE_KINDS } from '../../constants/visit.js'
import { tokens } from '../../theme/tokens.js'
import { formatDay, formatTime } from '../../utils/hospitalTime.js'

/**
 * What the doctors wrote, newest first: the visit it began with, rounds, and
 * discharge summaries. Nurses get the medicines and instructions only.
 */
function StayNotes({ notes, title, action, onPrint }) {
  return (
    <Panel title={title} action={action}>
      {notes.length === 0 && <Typography color="text.secondary">Nothing written yet.</Typography>}
      {notes.map((note, index) => (
        <Accordion key={note.id} defaultExpanded={index === 0} disableGutters elevation={0} sx={{ borderTop: `1px solid ${tokens.line}`, '&::before': { display: 'none' } }}>
          <AccordionSummary expandIcon={<ExpandMoreOutlined />} sx={{ px: 0 }}>
            <Box>
              <Typography sx={{ fontWeight: 600 }}>
                {NOTE_KINDS[note.kind].label}, {formatDay(note.finishedAt)}, {formatTime(note.finishedAt)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {note.doctor.name}
                {note.medicines.length > 0 && ` · ${note.medicines.length === 1 ? '1 medicine' : `${note.medicines.length} medicines`}`}
              </Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ px: 0 }}>
            <ConsultationRecord consultation={note} />
            {note.kind === 'DISCHARGE' && note.diagnosis && (
              <Button size="small" variant="contained" startIcon={<PrintOutlined />} onClick={() => onPrint(note)} sx={{ mt: 2 }}>
                Print summary
              </Button>
            )}
          </AccordionDetails>
        </Accordion>
      ))}
    </Panel>
  )
}

export default StayNotes
