import Box from '@mui/material/Box'
import Letterhead from '../common/Letterhead.jsx'
import { describeNote, implantNumbers, SURGERY_NOTES, THEATRE_ROLES } from '../../constants/theatre.js'
import { patientFacts } from '../../helper/patient.js'
import { formatPaperDay, formatTime } from '../../utils/hospitalTime.js'

/** The operation on paper, for the patient's file: who, when, and the latest notes. */
function SurgerySheet({ surgery }) {
  const { hospital, patient } = surgery
  const notes = Object.keys(SURGERY_NOTES).map((kind) => surgery.notes.find((note) => note.kind === kind)).filter(Boolean)
  const implants = surgery.implants.filter((implant) => !implant.removedAt)
  const samples = surgery.samples.filter((sample) => !sample.removedAt)
  const facts = [
    ['Patient', patient.name],
    ...patientFacts(patient),
    ['Admission no.', surgery.admissionNo],
    ['Operation', [surgery.operation, surgery.site].filter(Boolean).join(', ')],
    ['Surgeon', surgery.surgeon.name],
    ['Anaesthetist', surgery.anaesthetist?.name],
    ...surgery.members.map(({ role, name }) => [THEATRE_ROLES[role], name]),
    ['Room', surgery.room.name],
    ['Day', formatPaperDay(surgery.inRoomAt ?? surgery.startsAt)],
    ['Operated', surgery.begunAt && [surgery.begunAt, surgery.outOfRoomAt].filter(Boolean).map(formatTime).join(' to ')],
  ].filter(([, value]) => value)

  return (
    <Box component="article" aria-label="Operation note" sx={{ display: 'none', '@media print': { display: 'block' }, color: '#000', fontSize: '11pt', lineHeight: 1.5 }}>
      <Letterhead hospital={hospital} title={`Operation ${surgery.surgeryNo}`} />
      <Box component="dl" sx={{ m: 0, mb: 2.5, display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 4 }}>
        {facts.map(([label, value]) => (
          <Box key={`${label} ${value}`} sx={{ display: 'flex', gap: 1 }}>
            <Box component="dt" sx={{ minWidth: '28mm' }}>{label}</Box>
            <Box component="dd" sx={{ m: 0, fontWeight: 600 }}>{value}</Box>
          </Box>
        ))}
      </Box>
      {[
        ['Left in the patient', implants.map((implant) => [implant.name, implant.place, implant.maker, implantNumbers(implant)])],
        ['Taken out for the lab', samples.map(({ name, note }) => [name, note])],
      ].map(
        ([title, lines]) =>
          lines.length > 0 && (
            <Box key={title} sx={{ mb: 2.5, breakInside: 'avoid' }}>
              <Box sx={{ fontWeight: 700 }}>{title}</Box>
              {lines.map((parts, i) => <Box key={i}>{parts.filter(Boolean).join(', ')}</Box>)}
            </Box>
          ),
      )}
      {notes.map((note) => (
        <Box key={note.id} sx={{ mb: 3 }}>
          <Box sx={{ fontWeight: 700, fontSize: '13pt', borderBottom: '1px solid #999', mb: 1 }}>{SURGERY_NOTES[note.kind].title}</Box>
          {describeNote(note).map(([label, text]) => (
            <Box key={label} sx={{ mb: 1, breakInside: 'avoid' }}>
              <Box sx={{ fontWeight: 700 }}>{label}</Box>
              <Box sx={{ whiteSpace: 'pre-line' }}>{text}</Box>
            </Box>
          ))}
          <Box sx={{ mt: 4, ml: 'auto', width: '65mm', borderTop: '1px solid #000', pt: 0.5, textAlign: 'center' }}>{note.writtenBy}</Box>
        </Box>
      ))}
    </Box>
  )
}

export default SurgerySheet
