import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import ConsultationRecord from './ConsultationRecord.jsx'
import Panel from '../common/Panel.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { NOTE_FIELDS } from '../../constants/visit.js'
import { useAddVisitNote } from '../../hooks/useVisit.js'
import { formatDay, formatTime } from '../../utils/hospitalTime.js'

/** A finished visit: read it, print the prescription, add a note. */
function FinishedVisit({ visit }) {
  const [adding, setAdding] = useState(false)
  const note = useAddVisitNote()
  const { consultation, appointment } = visit

  return (
    <Panel
      title="Consultation"
      action={
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Button
            size="small"
            variant="outlined"
            color="inherit"
            onClick={() => {
              note.reset()
              setAdding(true)
            }}
          >
            Add note
          </Button>
          <Button size="small" variant="contained" startIcon={<PrintOutlined />} onClick={() => window.print()}>
            Print prescription
          </Button>
        </Box>
      }
    >
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Finished {formatDay(consultation.finishedAt)}, {formatTime(consultation.finishedAt)}. The record is locked.
      </Typography>
      <ConsultationRecord consultation={consultation} />
      {adding && (
        <FormDialog
          title="Add a note"
          text="It is added below the record with your name and the time. It can't be changed afterwards."
          fields={NOTE_FIELDS}
          mutation={note}
          toPayload={(values) => ({ id: appointment.id, ...values })}
          submitLabel="Add note"
          onClose={() => setAdding(false)}
          onSaved={() => setAdding(false)}
        />
      )}
    </Panel>
  )
}

export default FinishedVisit
