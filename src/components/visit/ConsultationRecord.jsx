import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { describeDose, NOTE_KINDS } from '../../constants/visit.js'
import { tokens } from '../../theme/tokens.js'
import { formatDay, formatTime } from '../../utils/hospitalTime.js'

function Part({ label, children }) {
  return (
    <Box>
      <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>{label}</Typography>
      <Box sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{children}</Box>
    </Box>
  )
}

/** A finished note, to read: of a visit, a round or a discharge. */
function ConsultationRecord({ consultation }) {
  const { medicines, followUpOn, notes, warnings, warningReason } = consultation

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      {NOTE_KINDS[consultation.kind].fields.filter((field) => consultation[field.name]).map((field) => (
        <Part key={field.name} label={field.label}>{consultation[field.name]}</Part>
      ))}
      {medicines.length > 0 && (
        <Part label="Prescription">
          <Box component="ol" sx={{ m: 0, pl: 2.5, display: 'grid', gap: 0.5 }}>
            {medicines.map((medicine, index) => (
              <li key={index}>
                <strong>{medicine.name}</strong>
                {describeDose(medicine) && `: ${describeDose(medicine)}`}
                {medicine.instructions && `. ${medicine.instructions}`}
              </li>
            ))}
          </Box>
        </Part>
      )}
      {warnings?.length > 0 && (
        <Part label="Warned about, and why it was right">
          {warnings.map((text) => <div key={text}>{text}</div>)}
          <strong>{warningReason}</strong>
        </Part>
      )}
      {followUpOn && <Part label="Come back on">{formatDay(followUpOn)}</Part>}
      {notes.map((note) => (
        <Box key={note.id} sx={{ pl: 1.5, borderLeft: `3px solid ${tokens.amber}` }}>
          <Part label={`Added by ${note.writtenBy}, ${formatDay(note.createdAt)}, ${formatTime(note.createdAt)}`}>{note.text}</Part>
        </Box>
      ))}
    </Box>
  )
}

export default ConsultationRecord
